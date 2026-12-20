const express = require('express');
const router = express.Router();
const multer = require('multer');
const auth = require('../middleware/auth');
const Document = require('../models/Document');
const { extractText } = require('../utils/parser');
const { analyzePaper } = require('../utils/ai');

// Configure multer for memory storage
const upload = multer({ 
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 } // 10MB limit
});

// Upload and analyze endpoint
router.post('/', auth, upload.single('file'), async (req, res) => {
  try {
    const summaryLength = parseInt(req.body.summaryLength) || 500;
    const summaryStyle = req.body.summaryStyle || 'academic';
    let textContent = '';
    let originalFilename = 'Pasted Text';

    if (req.file) {
      originalFilename = req.file.originalname;
      textContent = await extractText(req.file.buffer, req.file.mimetype);
    } else if (req.body.text) {
      textContent = req.body.text;
    } else {
      return res.status(400).json({ error: 'Please provide a file or pasted text.' });
    }

    if (!textContent || textContent.trim().length < 50) {
      return res.status(400).json({ success: false, error: 'No readable text found in PDF' });
    }

    let pdfBuffer = null;
    if (req.file && req.file.mimetype === 'application/pdf') {
      pdfBuffer = req.file.buffer;
    }

    // Call AI to analyze the paper
    const aiInsights = await analyzePaper(textContent, summaryLength, pdfBuffer, { summaryStyle });

    // Save to Database
    const newDoc = new Document({
      userId: req.user.id,
      title: req.body.title || originalFilename,
      originalFilename,
      textContent,
      insights: aiInsights
    });

    await newDoc.save();

    res.json({ document: newDoc });
  } catch (err) {
    console.error("Upload Error:", err);
    res.status(500).json({ success: false, error: err.message });
  }
});

// Get user documents
router.get('/', auth, async (req, res) => {
  try {
    const docs = await Document.find({ userId: req.user.id }).sort({ createdAt: -1 }).select('-textContent');
    res.json({ documents: docs });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get single document by ID
router.get('/:id', auth, async (req, res) => {
  try {
    const doc = await Document.findById(req.params.id);
    if (!doc) return res.status(404).json({ error: 'Document not found' });
    if (doc.userId.toString() !== req.user.id) return res.status(401).json({ error: 'Not authorized' });

    res.json({ document: doc });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});



module.exports = router;
