const { GoogleGenAI } = require("@google/genai")

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
})

// HR rounds cover a different set of topics than the behavioral round —
// no Leadership Principles here, just standard recruiter screening areas.
const HR_TOPICS = [
  'Reason for Leaving / Career Move',
  'Career Goals & Motivation',
  'Culture Fit',
  'Compensation Expectations',
  'Notice Period & Availability',
  'Relocation & Work Mode Preference',
  'Team & Conflict Handling',
  'Long-term Commitment',
]

const MIN_QUESTIONS = 5
const MAX_QUESTIONS = 10

// POST /api/hr/next-question
// Same adaptive, one-question-at-a-time pattern as the behavioral round's
// generateNextQuestion — just a different topic list and recruiter tone.
async function generateNextHRQuestion(req, res) {
  try {
    const { resumeData, transcript = [], askedTopics = [] } = req.body

    if (!resumeData || Object.keys(resumeData).length === 0) {
      return res.status(400).json({ error: "No resume data provided" })
    }

    let resumeContext = "Candidate Resume:\n\n"
    for (const [key, value] of Object.entries(resumeData)) {
      if (value && (Array.isArray(value) ? value.length > 0 : String(value).trim().length > 0)) {
        resumeContext += Array.isArray(value) ? `${key}: ${value.join(", ")}\n` : `${key}: ${value}\n`
      }
    }

    const transcriptText = transcript.length
      ? transcript.map(t => `${t.speaker === 'ai' ? 'Interviewer' : 'Candidate'}: ${t.text}`).join("\n")
      : "(interview has not started yet)"

    const questionsAskedSoFar = transcript.filter(t => t.speaker === 'ai').length
    const remainingTopics = HR_TOPICS.filter(t => !askedTopics.includes(t))

    const prompt = `
You are a friendly, professional HR recruiter conducting a LIVE, adaptive screening call.
This is NOT a technical or behavioral deep-dive — keep the tone conversational and human.

${resumeContext}

HR topics to cover: ${HR_TOPICS.join(", ")}

Conversation so far:
${transcriptText}

Topics already covered: ${askedTopics.length ? askedTopics.join(", ") : "none yet"}
Topics not yet covered: ${remainingTopics.length ? remainingTopics.join(", ") : "none — all covered"}
Questions asked so far: ${questionsAskedSoFar}
Minimum questions before ending: ${MIN_QUESTIONS}
Maximum questions allowed: ${MAX_QUESTIONS}

Instructions:
- Look at the candidate's most recent answer, if any.
- If their answer to a question like notice period, expected salary, or availability was vague
  ("soon", "reasonable", "flexible"), ask a natural follow-up requesting a specific number/timeframe —
  this data needs to be concrete for a recruiter's records.
- Otherwise move to a new topic not yet covered.
- Keep questions short, warm, and conversational — this is a call, not a written form.
- Do NOT end before ${MIN_QUESTIONS} questions.
- You MAY end once at least ${MIN_QUESTIONS} questions are asked AND you've covered the essentials
  (notice period, compensation expectation, and reason for the move, at minimum).
- You MUST end once ${MAX_QUESTIONS} questions have been reached.
- If the candidate's last answer contained a concrete, extractable data point (an exact notice
  period, an exact salary figure/range, or a clear yes/no on relocation), include it in
  "extractedField" so it can be saved separately. Otherwise omit "extractedField".

Return ONLY valid JSON:
{
  "done": false,
  "question": "...",
  "topic": "...",
  "isFollowUp": false,
  "extractedField": { "key": "noticePeriod", "value": "30 days" },
  "reasoning": "one short sentence"
}

If ending, set "done": true, omit "question"/"topic"/"isFollowUp", but include "reasoning" and
a "closingRemark" — a warm, natural spoken sign-off thanking the candidate.
`

    const response = await ai.models.generateContent({
      model: "gemini-3.6-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        temperature: 0.6,
        maxOutputTokens: 1500,
        thinkingConfig: { thinkingLevel: "low" },
      },
    })

    const text = typeof response.text === "function" ? response.text() : response.text

    let parsed
    try {
      parsed = JSON.parse(text)
    } catch {
      const match = text.match(/\{[\s\S]*\}/)
      if (!match) return res.status(500).json({ error: "Gemini returned invalid JSON" })
      parsed = JSON.parse(match[0])
    }

    // Hard safety net — never trust the model alone for the ceiling
    if (!parsed.done && questionsAskedSoFar >= MAX_QUESTIONS) {
      parsed.done = true
      parsed.closingRemark = parsed.closingRemark || "That covers everything I needed — thanks so much for your time!"
    }

    return res.json(parsed)
  } catch (err) {
    console.error(err)
    return res.status(500).json({ error: err.message || "Something went wrong" })
  }
}

module.exports = { generateNextHRQuestion }