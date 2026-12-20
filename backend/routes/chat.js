const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const Document = require('../models/Document');
const { chatWithPaper } = require('../utils/ai');

// Chat with a specific document
router.post('/:id', auth, async (req, res) => {
  try {
    const { question } = req.body;
    
    if (!question) {
      return res.status(400).json({ error: 'Question is required' });
    }

    // Fetch document to get context
    const doc = await Document.findById(req.params.id);
    if (!doc) return res.status(404).json({ error: 'Document not found' });
    if (doc.userId.toString() !== req.user.id) return res.status(401).json({ error: 'Not authorized' });

    // Chat with AI
    const answer = await chatWithPaper(doc.textContent, question);

    res.json({ answer });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
