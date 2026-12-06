const userobj=require('../models/userSchema');
const bcrypt=require('bcryptjs');
const{validationResult}=require('express-validator');

module.exports.signup=async (req,res)=>{
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json({ success: false, message: "Please provide valid input" });
    }

    try{
        const {name,email,password}=req.body;
        if(!email||!password){
            return res.status(400).json({success:false,message:"Please provide email and password"});
        }

        const existingUser=await userobj.findOne({email});
        if(existingUser){
            return res.status(400).json({success:false,message:"User already exists"});
        }
        const hashedPassword=await bcrypt.hash(password,12);

        const newUser=new userobj({name,email,password:hashedPassword});
        await newUser.save();

        let token=await newUser.generateAuthToken();
        res.status(201).json({success:true,message:"User created successfully",token});

    }
catch(err){
        console.error('Signup error:', err);
        res.status(500).json({success:false,message:"Internal server error"});
    }
}

module.exports.login=async (req,res)=>{
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json({ success: false, message: "Please provide valid input" });
    }
    try{
        const {email,password}=req.body;
        if(!email||!password){
            return res.status(400).json({success:false,message:"Please provide email and password"});
        }
        const user=await userobj.findOne({email});
        if(!user){
            return res.status(400).json({success:false,message:"User does not exist"});
        }
        const ispasswordCorrect=await bcrypt.compare(password,user.password);
        if(!ispasswordCorrect){
            return res.status(400).json({success:false,message:"Invalid credentials"});
        }
        let token =await user.generateAuthToken();
        return res.status(200).json({success:true,message:"Login successful", token:token});
    } catch (err) {
        console.error('Login error:', err);
        res.status(500).json({success:false,message:"Internal server error"});
    }
}