const resultSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  
  attempts: [{
    questionId: { type: mongoose.Schema.Types.ObjectId, ref: "Question" },
    topic: String,           // denormalized copy — avoids extra populate() calls for dashboard charts
    selectedOption: Number,
    correctOption: Number,   // store it here too, so review screen doesn't need another query
    isCorrect: Boolean,
    timeTaken: Number
  }],

  totalQuestions: Number,
  correctCount: Number,
  wrongCount: Number,
  skippedCount: Number,
  score: Number,
  accuracy: Number,          // %
  avgTimePerQuestion: Number,

  topicWiseBreakdown: {      // THIS is what powers your dashboard charts
    type: Map,
    of: {
      total: Number,
      correct: Number,
      accuracy: Number
    }
  },

  startedAt: Date,
  submittedAt: Date
}, { timestamps: true });