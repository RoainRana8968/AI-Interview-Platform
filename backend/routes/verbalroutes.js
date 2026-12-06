const express=require("express");
const {userauth}=require("../authorization/userauthorization");
let router=express.Router();
const {fetchquestions}=require("../controllers/verbalcontroller")
router.get("/fetchquestions",userauth,fetchquestions)
module.exports=router
