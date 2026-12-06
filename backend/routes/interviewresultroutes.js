const express=require("express");
const router=express.Router();
const {EvaluateInterview}=require("../controllers/interviewresultcontroller");

router.post("/evaluate",EvaluateInterview);
// router.get("/fetchResults/:userId",FetchResults);
module.exports=router;