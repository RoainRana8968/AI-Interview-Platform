const multer = require("multer");
const { CloudinaryStorage } = require("multer-storage-cloudinary");
const cloudinary = require("../config/cloudinary");
let express=require("express");
const { uploadResume } = require("../controllers/resumecontroller");
let router=express.Router();

const storage = new CloudinaryStorage({
  cloudinary,
  params: {
    folder: "resumes",
    resource_type: "raw",
  },
});

const upload = multer({ storage })

// Route: POST /api/upload-resume
router.post('/uploadresume', upload.single('resume'), uploadResume)

module.exports = router