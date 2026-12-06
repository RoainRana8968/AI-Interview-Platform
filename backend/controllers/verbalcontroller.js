const verobj=require("../models/verbalquesSchema");

async function fetchquestions(req,res){
      try {
        const questions = await verobj.aggregate([
      {
        $match: {
          category: 'verbal'
        }
      },
      {
        $sample: {
          size: 10
        }
      }
    ]);
        res.json({success:true,questions});
      } catch (err) {  console.error("fetchquestions error:", err);
        res.status(500).json({ error: "Failed to fetch questions" });
      }
}

module.exports={fetchquestions}