const express = require('express')
const { generateNextHRQuestion } =require("../controllers/Hrquestioncontroller")
const router = express.Router()
const { userauth } = require('../authorization/userauthorization')
 
// POST /api/hr/next-question
router.post('/next-question',userauth, generateNextHRQuestion)
 
module.exports = router