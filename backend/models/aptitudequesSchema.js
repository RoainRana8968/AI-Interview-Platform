// seed.js
// Run with: node seed.js
// Populates the "questions" collection with quant aptitude questions.

const mongoose = require("mongoose");

const apquestionSchema = new mongoose.Schema({
  category: { type: String, default: "quant" },
  topic: String,
  difficulty: { type: String, enum: ["easy", "medium", "hard"] },
  questionText: String,
  options: [String],
  correctOption: Number, // index 0-3
  explanation: String,
});

const Apquestion = mongoose.model("Apquestion", apquestionSchema);
module.exports=Apquestion;



