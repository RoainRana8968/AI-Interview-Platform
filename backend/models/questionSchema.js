const mongoose=require("mongoose")

const questionSchema = new mongoose.Schema({
  id: Number,
  title: String,
  slug: { type: String, unique: true },
  difficulty: String,
  acceptance: String,
  tags: [String],
  description: [String],
  examples: [
    { id: Number, input: String, output: String, explanation: String },
  ],
  constraints: [String],
  hints: [String],
  starterCode: {
    java: String,
    python: String,
    cpp: String,
    javascript: String,
    go: String,
  },
  testCases: mongoose.Schema.Types.Mixed, // varies per problem shape
});

module.exports= mongoose.model('Question', questionSchema);