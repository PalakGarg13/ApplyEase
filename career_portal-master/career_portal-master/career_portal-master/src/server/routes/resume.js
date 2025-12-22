const express = require("express");
const pool = require("../config/database");
const multer = require('multer');
const pdfParse = require('pdf-parse');
const mammoth = require('mammoth');

const router = express.Router();

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 }
});

function normalizeText(text) {
  return (text || '')
    .replace(/\r/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

function extractEmail(text) {
  const m = text.match(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i);
  return m ? m[0] : null;
}

function extractPhone(text) {
  // permissive: matches +91, spaces, dashes
  const m = text.match(/(\+?\d{1,3}[\s-]?)?(\(?\d{3}\)?[\s-]?)?\d{3}[\s-]?\d{4}/);
  return m ? m[0] : null;
}

function hasSection(text, sectionName) {
  const re = new RegExp(`(^|\\n)\\s*${sectionName}\\s*(\\n|$)`, 'i');
  return re.test(text);
}

function computeKeywordSuggestions(text) {
  const stop = new Set([
    'the','and','or','a','an','to','of','in','for','with','on','at','by','from','as','is','are','was','were','be','been','it','this','that','these','those','you','your','i','we','our','us','they','their','them','using','used','use','based'
  ]);

  const words = (text.toLowerCase().match(/[a-z]{3,}/g) || [])
    .filter(w => !stop.has(w));

  const freq = new Map();
  for (const w of words) freq.set(w, (freq.get(w) || 0) + 1);

  // return top 12 frequent words as "keywords" (simple heuristic)
  return [...freq.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 12)
    .map(([w]) => w);
}

function analyzeResumeText(rawText) {
  const text = normalizeText(rawText);
  const lower = text.toLowerCase();

  const checks = {
    contactInfo: Boolean(extractEmail(text)) || Boolean(extractPhone(text)),
    education: hasSection(text, 'education') || lower.includes('university') || lower.includes('college'),
    projects: hasSection(text, 'projects') || lower.includes('project'),
    experience: hasSection(text, 'experience') || hasSection(text, 'work experience') || lower.includes('intern'),
    skills: hasSection(text, 'skills') || lower.includes('skills'),
    summary: hasSection(text, 'summary') || hasSection(text, 'introduction') || hasSection(text, 'objective')
  };

  const strengths = [];
  const improvements = [];

  if (checks.contactInfo) strengths.push('Contact information detected (email/phone).');
  else improvements.push('Add clear contact info (email + phone) at the top.');

  if (checks.summary) strengths.push('A Summary/Introduction section is present.');
  else improvements.push('Add a short Summary/Introduction section (2-3 lines).');

  if (checks.skills) strengths.push('Skills section detected.');
  else improvements.push('Add a Skills section with role-relevant keywords.');

  if (checks.projects) strengths.push('Projects section detected.');
  else improvements.push('Add a Projects section with 2-4 strong projects.');

  if (checks.education) strengths.push('Education information detected.');
  else improvements.push('Add an Education section with degree, institute, year, and score/CGPA.');

  // Basic quantification check
  const hasNumbers = /\b\d+%?\b/.test(text);
  if (hasNumbers) strengths.push('Quantified details detected (numbers/metrics).');
  else improvements.push('Add quantifiable impact (numbers, % improvements, scale, users, latency, etc.).');

  // Action verbs (simple)
  const actionVerbs = ['developed','built','designed','implemented','optimized','created','led','improved','automated','deployed','integrated','reduced','increased','analyzed'];
  const actionCount = actionVerbs.reduce((acc, v) => acc + (lower.includes(v) ? 1 : 0), 0);
  if (actionCount >= 5) strengths.push('Good usage of action verbs in bullet points.');
  else improvements.push('Use more strong action verbs (Developed, Implemented, Optimized, Led, Deployed).');

  // Formatting recommendations (generic ATS)
  const formatIssues = [
    'Use single-column layout and standard section headings.',
    'Avoid tables, text boxes, and graphics.',
    'Use consistent date formats (e.g., 2023-2027).',
    'Keep links as plain text URLs.'
  ];

  // Scoring
  const base = 40;
  const sectionScore = Object.values(checks).filter(Boolean).length * 8; // up to 48
  const quantScore = hasNumbers ? 8 : 0;
  const verbScore = Math.min(actionCount * 1.5, 8);
  const lengthScore = text.length > 1500 ? 6 : (text.length > 800 ? 4 : 0);
  const score = Math.max(0, Math.min(100, Math.round(base + sectionScore + quantScore + verbScore + lengthScore)));

  const keywordSuggestions = computeKeywordSuggestions(text);

  return {
    score,
    strengths,
    improvements,
    keywordSuggestions,
    formatIssues,
    atsCompatibility: {
      contactInfo: checks.contactInfo,
      education: checks.education,
      projects: checks.projects,
      experience: checks.experience,
      skills: checks.skills,
      summary: checks.summary,
      keywords: keywordSuggestions.length >= 8 ? 'good' : 'moderate',
      formatting: 'check'
    }
  };
}

// Ensure table exists
(async () => {
  try {
    await pool.query(`
      CREATE TABLE IF NOT EXISTS resumes (
        user_id TEXT PRIMARY KEY,
        data JSONB NOT NULL,
        updated_at TIMESTAMP NOT NULL DEFAULT NOW()
      );
    `);
    console.log("resumes table is ready");
  } catch (err) {
    console.error("Failed to ensure resumes table:", err);
  }
})();

// Get resume by userId
router.get('/:userId', async (req, res) => {
  const { userId } = req.params;
  try {
    const { rows } = await pool.query('SELECT data, updated_at as "updatedAt" FROM resumes WHERE user_id = $1', [userId]);
    if (!rows[0]) return res.json(null);
    res.json(rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch resume' });
  }
});

// Analyze uploaded resume (PDF/DOCX)
router.post('/analyze', upload.single('file'), async (req, res) => {
  try {
    const file = req.file;
    if (!file) return res.status(400).json({ error: 'No file uploaded' });

    const name = (file.originalname || '').toLowerCase();
    const mime = (file.mimetype || '').toLowerCase();

    let extractedText = '';
    if (mime === 'application/pdf' || name.endsWith('.pdf')) {
      const parsed = await pdfParse(file.buffer);
      extractedText = parsed.text || '';
    } else if (
      mime === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' ||
      name.endsWith('.docx')
    ) {
      const result = await mammoth.extractRawText({ buffer: file.buffer });
      extractedText = result.value || '';
    } else {
      return res.status(400).json({ error: 'Unsupported file type. Upload PDF or DOCX.' });
    }

    const analysis = analyzeResumeText(extractedText);
    res.json({ analysis });
  } catch (err) {
    console.error('Resume analyze failed:', err);
    res.status(500).json({
      error: 'Failed to analyze resume',
      detail: err && err.message ? err.message : String(err)
    });
  }
});

// Upsert resume
router.put('/:userId', async (req, res) => {
  const { userId } = req.params;
  const resume = req.body;
  if (!resume || typeof resume !== 'object') {
    return res.status(400).json({ error: 'Invalid resume payload' });
  }
  try {
    const { rows } = await pool.query(
      `INSERT INTO resumes (user_id, data, updated_at)
       VALUES ($1, $2, NOW())
       ON CONFLICT (user_id) DO UPDATE SET data = EXCLUDED.data, updated_at = NOW()
       RETURNING data, updated_at as "updatedAt"`,
      [userId, resume]
    );
    res.json({ message: 'Resume saved', ...rows[0] });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to save resume' });
  }
});

module.exports = router;
