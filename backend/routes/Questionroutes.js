const express=require("express");
let router=express.Router();
const {userauth}=require("../authorization/userauthorization");
let {generateNextQuestion,fetchquestions}=require("../controllers/questionscontroller");
router.post("/next-question",userauth,generateNextQuestion);
router.get("/fetchquestions",userauth,fetchquestions)
module.exports=router;