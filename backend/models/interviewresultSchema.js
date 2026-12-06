const mongoose = require('mongoose')

// One document per completed interview round (behavioral, HR, etc).
// Scores are 0–10 per dimension — these are what drive the radar chart.
const interviewResultSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    roundType: { type: String, enum: ['behavioral', 'hr'], required: true },

    transcript: [
      {
        speaker: { type: String, enum: ['ai', 'me'] },
        text: String,
        principle: String, // e.g. which Leadership Principle this question targeted
      },
    ],

    // The actual axes of the radar chart. Keep this a flat, known shape
    // (not a Map like your aptitude schema) since the frontend always
    // needs these exact five keys to draw the chart consistently.
    dimensionScores: {
      cognitiveAbility: { type: Number, min: 0, max: 10 },
      problemSolving: { type: Number, min: 0, max: 10 },
      projectDepth: { type: Number, min: 0, max: 10 },
      thinkingAbility: { type: Number, min: 0, max: 10 },
      communication: { type: Number, min: 0, max: 10 },
    },

    overallScore: Number, // 0–10 average, for a quick headline number
    summary: String, // one paragraph the LLM writes explaining the scores
    recommendation: { type: String, enum: ['strong_hire', 'hire', 'borderline', 'no_hire'] },

    startedAt: Date,
    submittedAt: Date,
  },
  { timestamps: true }
)

module.exports = mongoose.model('InterviewResult', interviewResultSchema)