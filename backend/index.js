 const express = require('express');

const cors = require('cors');

const multer = require('multer');

const pdfParse = require('pdf-parse');

const pdf = pdfParse.default || pdfParse;

const { GoogleGenAI } = require('@google/genai');

require('dotenv').config();

const app = express();

app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 5000;

const upload = multer({

  storage: multer.memoryStorage(),

  fileFilter: (req, file, cb) => {

    if (file.mimetype === 'application/pdf') {

      cb(null, true);

    } else {

      cb(new Error('Only PDF files are allowed'), false);

    }

  }

});


// Gemini AI setup

const ai = new GoogleGenAI({

  apiKey: process.env.GEMINI_API_KEY

});



app.post('/api/parse-resume', upload.single('resume'), async (req, res) => {

  try {


    if (!req.file) {

      return res.status(400).json({ error: 'No file uploaded.' });

    }


    const pdfData = await pdf(req.file.buffer);

    const rawText = pdfData.text;

    const trimmedText = rawText.slice(0, 15000);

    const prompt = `

You are an expert resume parser. Extract the information from the following resume text.


Return ONLY a valid JSON object with this structure:

{

  "personalInfo": { "name": "", "email": "", "phone": "", "linkedin": "" },

  "experience": [ { "company": "", "role": "", "duration": "", "highlights": [] } ],

  "education": [ { "degree": "", "university": "", "year": "" } ],

  "skills": []

}


Rules:

- No markdown

- No explanations

- Only JSON

- If missing, use empty string or empty array


RESUME TEXT:

${trimmedText}

`;


    const response = await ai.models.generateContent({

      model: 'gemini-1.5-flash',

      contents: prompt,

      config: {

        responseMimeType: "application/json",

      }

    });


    const text =

      response.text ||

      response.candidates?.[0]?.content?.parts?.[0]?.text;


    if (!text) {

      return res.status(500).json({ error: 'Empty response from AI' });

    }


    let extractedJson;

    try {

      extractedJson = JSON.parse(text);

    } catch (err) {

      console.error("Invalid JSON from AI:", text);

      return res.status(500).json({

        error: 'AI returned invalid JSON',

        raw: text

      });

    }


    res.json(extractedJson);


  } catch (error) {

    console.error('Error parsing resume:', error.message);

    res.status(500).json({

      error: 'Failed to process the resume.',

      details: error.message

    });

  }

});



app.get('/abc', (req, res) => {

  res.send('def');

});



app.listen(PORT, () => {

  console.log(`Server running on http://localhost:${PORT}`);

}); 

/*const express = require('express');
const cors = require('cors');
const multer = require('multer');
const pdfLibrary = require('pdf-parse'); // We'll name it something neutral
const { GoogleGenAI } = require('@google/genai');
require('dotenv').config();

const app = express();
app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 8080;
const upload = multer({ storage: multer.memoryStorage() });
const genAI = new GoogleGenAI(process.env.GEMINI_API_KEY);

app.post('/api/parse-resume', upload.single('resume'), async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ error: 'No file uploaded.' });

    // --- DEBUGGING LOGS (Look at your terminal after uploading) ---
    console.log('--- PDF Library Debug ---');
    console.log('Type of library:', typeof pdfLibrary);
    console.log('Library keys:', Object.keys(pdfLibrary));

    // --- SMART RESOLUTION ---
    // This finds the function regardless of how Node loaded it
let parseFunction;

    if (typeof pdfLibrary === 'function') {
      parseFunction = pdfLibrary;
    } else if (typeof pdfLibrary.PDFParse === 'function') {
      // THIS is where your function is hiding!
      parseFunction = pdfLibrary.PDFParse; 
    } else if (pdfLibrary.default && typeof pdfLibrary.default === 'function') {
      parseFunction = pdfLibrary.default;
    }

    if (!parseFunction) {
      // Final fallback: Print the keys again if we still can't find it
      console.error("Available Keys:", Object.keys(pdfLibrary));
      throw new Error("Could not find a valid parsing function. Keys available: " + Object.keys(pdfLibrary).join(', '));
    }

    // 1. Extract Text
    const pdfData = await parseFunction(req.file.buffer);
    const rawText = pdfData.text;

    // 2. Prepare AI
    const model = genAI.getGenerativeModel({ 
      model: "gemini-1.5-flash",
      generationConfig: { responseMimeType: "application/json" }
    });

    const prompt = `Extract resume info into JSON: 
    { "personalInfo": {"name":"", "email":"", "phone":"", "linkedin":""}, 
      "experience": [{"company":"", "role":"", "duration":"", "highlights":[]}], 
      "education": [{"degree":"", "university":"", "year":""}], 
      "skills": [] }
    Resume: ${rawText.slice(0, 15000)}`;

    // 3. Get AI Response
    const result = await model.generateContent(prompt);
    const responseText = result.response.text();
    
    res.json(JSON.parse(responseText));

  } catch (error) {
    console.error('CRITICAL ERROR:', error.message);
    res.status(500).json({ error: 'Parsing failed', details: error.message });
  }
});

app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));*/

