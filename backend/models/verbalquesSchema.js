let mongoose=require("mongoose");

let verSchema=new mongoose.Schema({
category:String,
topic:String,
difficulty:{ type: String, enum: ["easy", "medium", "hard"] },
questionText:String,
options:[String],
correctoption:Number,
explaination:String,
})

let verquestion=mongoose.model("verbalQuestion",verSchema);
module.exports=verquestion;