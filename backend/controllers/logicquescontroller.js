 const logicquesobj=require('../models/logicquesSchema');
 const logicques = async (req, res) => {
  try {
      const questions = await logicquesobj.aggregate([
      {
        $match: {
          category: 'quant'
        }
      },
      {
        $sample: {
          size: 10
        }
      }
    ]);
    
    if(!questions) {
      console.log(questions);
      return res.status(404).json({ success: false, error: 'No logic questions found' });
    }
    else{
        console.log(questions);
        res.status(200).json({ success: true, questions });
    }
  } catch (error) {
    console.error('Error fetching logic questions:', error);
    res.status(500).json({ success: false, error: 'Failed to fetch logic questions' });
  }}
  module.exports = { logicques };