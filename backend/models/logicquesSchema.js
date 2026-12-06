const mongoose=require("mongoose");
const Schema=new mongoose.Schema({
     questionText: {
        type: String,
    },

    options: [String],

    difficulty: {
        type: String,
        enum: ["easy", "medium", "hard"]
    },

    category: {
        type: String,
        default: "logic"
    },

    correctOption: Number,

    explanation: String
    });

        const logicques=mongoose.model("logicques",Schema);
        module.exports=logicques;
    
