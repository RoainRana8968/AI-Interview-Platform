// const OpenAI = require('openai')
// const openai = new OpenAI({
//   apiKey: process.env.OPENAI_KEY,
// })

const Question=require("../models/questionSchema");

const { GoogleGenAI } = require("@google/genai");
  const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
});

// Amazon's interviews are built around these Leadership Principles.
// Feeding them into the prompt is what makes the questions feel
// "Amazon level" instead of generic behavioral questions.
const LEADERSHIP_PRINCIPLES = [
  'Customer Obsession',
  'Ownership',
  'Invent and Simplify',
  'Are Right, A Lot',
  'Learn and Be Curious',
  'Hire and Develop the Best',
  'Insist on the Highest Standards',
  'Think Big',
  'Bias for Action',
  'Frugality',
  'Earn Trust',
  'Dive Deep',
  'Have Backbone; Disagree and Commit',
  'Deliver Results',
]
// POST /api/generate-questions
// Expects body: { skills: [...], projects: [...], lastRole: '...' }
// Returns: { questions: [{ question, principle }, ...] }  (at least 10)

// async function generateQuestions(req, res)  {
//   try {
//     const resumeData = req.body;

//     if (!resumeData || Object.keys(resumeData).length === 0) {
//       return res.status(400).json({
//         error: "No resume data provided",
//       });
//     }

//     // Build resume context dynamically
//     let resumeContext = "Candidate Resume:\n\n";
//     let hasData = false;

//     for (const [key, value] of Object.entries(resumeData)) {
//       if (
//         value &&
//         (Array.isArray(value)
//           ? value.length > 0
//           : String(value).trim().length > 0)
//       ) {
//         hasData = true;

//         if (Array.isArray(value)) {
//           resumeContext += `${key}: ${value.join(", ")}\n`;
//         } else {
//           resumeContext += `${key}: ${value}\n`;
//         }
//       }
//     }

//     if (!hasData) {
//       return res.status(400).json({
//         error: "Resume data is empty",
//       });
//     }

// const prompt = `
// You are an Amazon Bar Raiser interviewer.

// Your task is to generate a realistic Amazon behavioral interview.

// Analyze the candidate's resume first, then create interview questions.

// Candidate Resume:
// ${resumeContext}

// Amazon Leadership Principles:
// ${LEADERSHIP_PRINCIPLES.join(", ")}

// Instructions:

// - Generate exactly 10 interview questions.
// - Every question must assess one of Amazon's Leadership Principles.
// - Every question should relate to the candidate's resume whenever possible.
// - If the resume contains projects, ask questions about the decisions, challenges, failures, ownership, teamwork, and impact in those projects.
// - If the resume contains internships or work experience, ask questions based on that experience.
// - If the resume only contains education or certifications, generate questions from those.
// - If some information is missing, do NOT ask about it.
// - Ask follow-up questions that verify whether the candidate actually performed the work mentioned.
// - Prefer STAR-format behavioral questions (Situation, Task, Action, Result).
// - Do not ask theoretical or definition-based questions.

// Distribute the questions across these leadership principles:
// - Customer Obsession
// - Ownership
// - Invent and Simplify
// - Learn and Be Curious
// - Bias for Action
// - Earn Trust
// - Dive Deep
// - Deliver Results
// - Think Big
// - Have Backbone; Disagree and Commit

// Return ONLY valid JSON in this exact format:

// {
//   "questions": [
//     {
//       "question": "Tell me about a time you took ownership of a project when nobody asked you to.",
//       "principle": "Ownership"
//     },
//     {
//       "question": "Describe a difficult technical problem you solved in your AI Interview Platform project.",
//       "principle": "Dive Deep"
//     }
//   ]
// }
// `;
// const response = await ai.models.generateContent({
//   model: "gemini-3.6-flash",
//   contents: prompt,
//   config: {
//     responseMimeType: "application/json",
//     temperature: 0.7,
//     maxOutputTokens: 4000, // was 1200 — give room for thinking + full JSON
//     thinkingConfig: {
//       thinkingLevel: "low", // keep reasoning brief so it doesn't eat the budget
//     },
//   },
// });
// const text =
//   typeof response.text === "function"
//     ? response.text()
//     : response.text;
//     // const response = await result.response;
//     // const text = response.text();

//  let parsed;
// try {
//   parsed = JSON.parse(text);
// } catch (err) {
//   // try to salvage: find the first { and last } and reparse
//   const match = text.match(/\{[\s\S]*\}/);
//   if (match) {
//     try {
//       parsed = JSON.parse(match[0]);
//     } catch (e2) {
//       console.error("Gemini returned invalid JSON:", text);
//       return res.status(500).json({ error: "Gemini returned invalid JSON" });
//     }
//   } else {
//     console.error("Gemini returned invalid JSON:", text);
//     return res.status(500).json({ error: "Gemini returned invalid JSON" });
//   }
// }

// if (
//   !parsed.questions ||
//   !Array.isArray(parsed.questions)
// ) {
//   return res.status(500).json({
//     error: "Invalid Gemini response",
//   });
// }

//     return res.json({
//       questions: parsed.questions,
//     });
//   } catch (err) {
//     console.error(err);

//     return res.status(500).json({
//       error: err.message || "Something went wrong",
//     });
//   }
// }

const MIN_QUESTIONS = 6
const MAX_QUESTIONS = 16

async function generateNextQuestion(req, res) {
  try {
    const { resumeData, transcript = [], askedPrinciples = [] } = req.body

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
    const remainingPrinciples = LEADERSHIP_PRINCIPLES.filter(p => !askedPrinciples.includes(p))

    const prompt = `
You are an Amazon Bar Raiser interviewer conducting a LIVE, adaptive behavioral interview.

${resumeContext}

Amazon Leadership Principles: ${LEADERSHIP_PRINCIPLES.join(", ")}

Conversation so far:
${transcriptText}

Principles already covered well: ${askedPrinciples.length ? askedPrinciples.join(", ") : "none yet"}
Principles not yet covered: ${remainingPrinciples.length ? remainingPrinciples.join(", ") : "none — all covered"}
Questions asked so far: ${questionsAskedSoFar}
Minimum questions before ending: ${MIN_QUESTIONS}
Maximum questions allowed: ${MAX_QUESTIONS}

Instructions:
- Look at the candidate's MOST RECENT answer (if any).
- If it was vague, generic, missing a concrete result/metric, or you can't tell if they personally did the work, ask a natural spoken FOLLOW-UP question that digs into that specific answer.
- Otherwise, move to a NEW leadership principle not yet covered, and ask a fresh STAR-format question grounded in their resume.
- Never repeat an already-covered principle unless it's a direct follow-up to the last answer.
- Decide whether to END the interview now:
  - Do NOT end before ${MIN_QUESTIONS} questions have been asked, no matter what.
  - You MAY end once you have asked at least ${MIN_QUESTIONS} questions AND you're genuinely satisfied that you've seen strong, specific, well-evidenced answers across a good spread of leadership principles — don't drag it out just to hit a number.
  - You MUST end once ${MAX_QUESTIONS} questions have been reached, even if not fully satisfied.
- Ask exactly ONE question at a time, conversational and natural to speak aloud — not clinical.

Return ONLY valid JSON:
{
  "done": false,
  "question": "...",
  "principle": "...",
  "isFollowUp": false,
  "reasoning": "one short sentence on why you're continuing or ending"
}

If ending, set "done": true and omit "question"/"principle"/"isFollowUp", but still include a short "reasoning" and a "closingRemark" — a natural spoken sign-off for the candidate (e.g. thanking them, telling them the interview is complete).
`

    const response = await ai.models.generateContent({
      model: "gemini-3.6-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        temperature: 0.7,
        maxOutputTokens: 2000,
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
      parsed.closingRemark = parsed.closingRemark || "That's everything I need — thanks so much for your time today."
    }

    return res.json(parsed)
  } catch (err) {
    console.error(err)
    return res.status(500).json({ error: err.message || "Something went wrong" })
  }
}

async function fetchquestions (req, res){
  try {
    const questions = await Question.aggregate([
      {
        $sample: {
          size: 10
        }
      }
    ]);
    res.json(questions);
  } catch (err) {  console.error("fetchquestions error:", err);
    res.status(500).json({ error: "Failed to fetch questions" });
  }
}

module.exports = {  generateNextQuestion ,fetchquestions}

// module.exports = { generateQuestions }