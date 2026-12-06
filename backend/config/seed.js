const mongoose = require("mongoose");
const Question = require("../models/questionSchema");
const PROBLEMS = require("./data/problems");
const Apquestions=require("../models/aptitudequesSchema");
const verobj=require("../models/verbalquesSchema");
const approblems=require("./data/approblems");
const logicobj=require("../models/logicquesSchema");
const logicproblems=require("./data/logicproblems");
const verproblems=require("./data/verbalproblems");
require("dotenv").config({ path: "../.env" });

async function seed() {
  try {
    await mongoose.connect(process.env.MONGO_URL);

    const docs = PROBLEMS.map(({ buildRunnable, ...rest }) => rest);

    // await Question.deleteMany({});
    // await Question.insertMany(docs);
    // await Apquestions.deleteMany({ category: "quant" });
    // await Apquestions.insertMany(approblems);
    
    await logicobj.deleteMany({});
    await logicobj.insertMany(logicproblems);

    await verobj.deleteMany({});
    await verobj.insertMany(verproblems);

    console.log(`Inserted ${docs.length} questions`);

    await mongoose.connection.close();
    process.exit(0);
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
}

seed();

