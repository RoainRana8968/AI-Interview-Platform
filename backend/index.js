const express = require('express')
require("dotenv").config();
const cors = require('cors')
const resumeRoutes = require('./routes/resumeroutes')
const questionroutes=require("./routes/Questionroutes")
const aptituderoutes=require("./routes/aptituderoutes")
const interviewresultroutes=require("./routes/interviewresultroutes")
const hrroutes=require("./routes/HRroutes")
const codeexecutionroutes=require("./routes/codeexecutionroutes")
const userroutes=require("./routes/userroutes")
const verbalroutes=require("./routes/verbalroutes")

const app = express();
const connectDB = require('./config/db') ;
connectDB();

// Middleware
app.use(cors())
app.use(express.json())

// Mount Routes
app.use('/upload', resumeRoutes)
app.use("/questions",questionroutes);
app.use("/aptitude", aptituderoutes);
app.use('/interview', interviewresultroutes)
app.use("/hr", hrroutes)
app.use("/code", codeexecutionroutes)
app.use("/user", userroutes)
app.use("/verbal",verbalroutes);
app.use("/logic",require("./routes/logicroutes"));

const Port = Number(process.env.PORT);
console.log(`Starting server on port ${Port}`);
app.listen(Port, () => {
  console.log(`Server running on port ${Port}`)
})