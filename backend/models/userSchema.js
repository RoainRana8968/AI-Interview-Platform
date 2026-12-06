const mongoose=require('mongoose');
const jwt=require('jsonwebtoken');
const userSchema = new mongoose.Schema({
  name: {
    type: String
  },
  email: {
    type: String,
    required: true,
    unique: true
  },
  password: {
    type: String,
    required: true,
    minLength: 6
  }
});
  

userSchema.methods.generateAuthToken = function () {
    try {
        const token = jwt.sign(
            {
                _id: this._id.toString()
            },
            process.env.SECRET_KEY,
            {
                expiresIn: "24h"
            }
        );

        return token;
    } catch (err) {
        console.error("Error generating auth token:", err);
        throw new Error("Error generating auth token");
    }
};
  const userobj=mongoose.model('user',userSchema);
    module.exports=userobj;
