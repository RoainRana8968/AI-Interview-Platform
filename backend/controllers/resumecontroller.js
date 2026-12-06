const pdfParse = require('pdf-parse')
const { GoogleGenAI } = require("@google/genai");
const mammoth = require("mammoth");
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
});

// const OpenAI = require('openai');
// const openai = new OpenAI({
//   apiKey: process.env.OPENAI_KEY,
// })
async function extractResumeInfo(resumeText) {

  // Guard against empty text (e.g. a scanned/image-only PDF with no
  // extractable text) so we don't waste an API call on nothing.
  if (!resumeText || resumeText.trim().length === 0) {
    return {
      skills: [],
      projects: [],
      lastRole: 'Unknown',
    }
  }

  const prompt = `Extract the following from this resume text and return ONLY valid JSON, with no extra commentary, no markdown code fences, nothing before or after the JSON:
 
{
  "skills": ["array of key technical/professional skills"],
  "projects": ["array of notable project or product names"],
  "lastRole": "most recent job title and company, as a single string"
}
 
Resume text:
"""
${resumeText}
"""`

  const response = await ai.models.generateContent({
    model: "gemini-3.6-flash",
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      temperature: 0.7,
      maxOutputTokens: 1200,
    },
  });

  const text =
    typeof response.text === "function"
      ? response.text()
      : response.text;



  // Even with response_format set, always parse defensively —
  // a malformed or truncated response should never crash the request.
  try {
    const parsed = JSON.parse(text)
    return {
      skills: Array.isArray(parsed.skills) ? parsed.skills : [],
      projects: Array.isArray(parsed.projects) ? parsed.projects : [],
      lastRole: typeof parsed.lastRole === 'string' ? parsed.lastRole : 'Unknown',
    }
  } catch (err) {
    console.error('Failed to parse LLM response as JSON:', text)
    // Fall back to something safe rather than letting the whole request fail.
    return {
      skills: [],
      projects: [],
      lastRole: 'Unknown',
    }
  }
}

async function extractTextFromResume(fileUrl, mimeType) {
  const response = await fetch(fileUrl);
  const arrayBuffer = await response.arrayBuffer();
  const buffer = Buffer.from(arrayBuffer);

  switch (mimeType) {
    case "application/pdf": {
      const pdf = await pdfParse(buffer);
      return pdf.text;
    }

    case "application/vnd.openxmlformats-officedocument.wordprocessingml.document": {
      const docx = await mammoth.extractRawText({ buffer });
      return docx.value;
    }

    case "text/plain": {
      return buffer.toString("utf8");
    }

    default:
      throw new Error("Unsupported file format");
  }
}

const uploadResume = async (req, res) => {
  console.log("req.file:", req.file);
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file was uploaded' })
    }

    const fileUrl = req.file.path // this is the Cloudinary URL, not a local path
    console.log('Uploaded to Cloudinary:', fileUrl)

    const resumeText = await extractTextFromResume(
      req.file.path,
      req.file.mimetype
    );

    const parsedData = await extractResumeInfo(resumeText);

    return res.json(parsedData);
  } catch (err) {
    console.error('Error parsing resume:', err)
    return res.status(500).json({ error: 'Something went wrong parsing the resume' })
  }
}

module.exports = { uploadResume }