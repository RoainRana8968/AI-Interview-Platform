const express = require('express');
const router = express.Router();
const logiccontroller = require('../controllers/logicquescontroller');
const{logicques}=logiccontroller;
const { userauth } = require('../authorization/userauthorization');

router.get('/fetchquestions',userauth, logicques);

module.exports = router;