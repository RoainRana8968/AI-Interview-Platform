const { GoogleGenAI } = require("@google/genai")
const InterviewResult = require('../models/interviewresultSchema')

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
})

// POST /api/interview/evaluate
// Expects body: { userId, roundType, transcript, resumeData }
// Returns: the saved InterviewResult document (includes dimensionScores)
async function EvaluateInterview(req, res) {
  try {
    const { userId, roundType, transcript, resumeData } = req.body

    if (!transcript || transcript.length === 0) {
      return res.status(400).json({ error: 'No transcript to evaluate' })
    }

    // Flatten the transcript into plain text for the prompt.
    const conversationText = transcript
      .map((t) => `${t.speaker === 'ai' ? 'Interviewer' : 'Candidate'}: ${t.text}`)
      .join('\n')

    const prompt = `You are scoring a completed interview transcript. Rate the candidate on
each dimension below, from 0 to 10, based ONLY on what they actually said in the transcript.
Be honest and specific — don't default to giving everyone a 7.

Dimensions:
- cognitiveAbility: how clearly they reasoned through problems and structured their answers
- problemSolving: how they approached obstacles or conflicts described in their answers
- projectDepth: how much real, specific detail they gave about their own projects vs. vague claims
- thinkingAbility: critical thinking and self-awareness shown in their answers
- communication: clarity, structure, and conciseness of how they expressed themselves

Return ONLY valid JSON, no markdown, in exactly this shape:

{
  "dimensionScores": {
    "cognitiveAbility": 0,
    "problemSolving": 0,
    "projectDepth": 0,
    "thinkingAbility": 0,
    "communication": 0
  },
  "overallScore": 0,
  "summary": "one paragraph explaining the scores",
  "recommendation": "strong_hire" | "hire" | "borderline" | "no_hire"
}

Candidate background: ${resumeData?.lastRole || 'Not specified'}

Transcript:
${conversationText}`

    const response = await ai.models.generateContent({
      model: "gemini-3.6-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        temperature: 0.3,
        maxOutputTokens: 1500,
        thinkingConfig: { thinkingLevel: "low" },
      },
    })

    const text = typeof response.text === "function" ? response.text() : response.text

    let evaluation
    try {
      evaluation = JSON.parse(text)
    } catch (err) {
      // Try to salvage: grab the first { ... } block and reparse.
      const match = text.match(/\{[\s\S]*\}/)
      if (!match) {
        console.error('Gemini returned invalid JSON:', text)
        return res.status(500).json({ error: 'Could not parse evaluation' })
      }
      try {
        evaluation = JSON.parse(match[0])
      } catch (err2) {
        console.error('Gemini returned invalid JSON:', text)
        return res.status(500).json({ error: 'Could not parse evaluation' })
      }
    }

    const result = await InterviewResult.create({
      userId,
      roundType: roundType || 'behavioral',
      transcript,
      dimensionScores: evaluation.dimensionScores,
      overallScore: evaluation.overallScore,
      summary: evaluation.summary,
      recommendation: evaluation.recommendation,
      submittedAt: new Date(),
    })

    return res.json(result)
  } catch (err) {
    console.error('Error evaluating interview:', err)
    return res.status(500).json({ error: err.message || 'Something went wrong evaluating the interview' })
  }
}

module.exports = { EvaluateInterview }