const express=require('express');
const router=express.Router();
const { signup,login } = require('../controllers/signupcontroller');
const userobj=require('../models/userSchema');
const {body}=require('express-validator');
const{userauth}=require("../authorization/userauthorization");

router.post(
  "/signup",
  [
    body('email').isEmail().withMessage('Please provide a valid email'),
    body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters long')
  ],
  signup
);

router.post(
  "/login",
  [
    body('email').isEmail().withMessage('Please provide a valid email'),
    body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters long')
  ],
  login
);

router.get("/fetchuser",userauth,(req,res)=>{
let user=req.user.user;
let userdata=userobj.findOne({_id:user._id});
res.status(200).json({success:true,user:userdata});
});

module.exports=router;
