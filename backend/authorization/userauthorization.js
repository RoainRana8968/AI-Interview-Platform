const jwt=require('jsonwebtoken');
const userobj=require('../models/userSchema');
module.exports.userauth=async function(req,res,next){
    try{
        const authHeader = req.header('Authorization') || req.header('authorization');
        if (!authHeader) {
            return res.status(401).json({success:false,message:"No token provided"});
        }
 
        const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : authHeader;
        const decoded = jwt.verify(token, process.env.SECRET_KEY);
        const user = await userobj.findOne({_id: decoded._id});
        if (!user) {
            return res.status(401).json({success:false,message:"Invalid token"});
        }
        req.user = user;
        next();
    } catch (err) {
         if (err.name === "TokenExpiredError") {
            return res.status(401).json({
                message: "Token expired"
            });
        }

        return res.status(401).json({
            message: "Invalid token"
        });
    }}