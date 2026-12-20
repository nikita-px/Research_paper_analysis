const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const Document = require('../models/Document');
const PDFDocument = require('pdfkit');
const { Document: DocxDocument, Packer, Paragraph, TextRun, HeadingLevel } = require('docx');

// Helper to sanitize text for PDFKit
const sanitizeForPDF = (text) => {
  if (!text) return '';
  // Convert bullet points and ensure basic latin-1 characters or just let pdfkit handle it using standard fonts
  return text.toString().replace(/[^\x00-\x7F]/g, " "); 
};

router.get('/:id/pdf', auth, async (req, res) => {
  try {
    const doc = await Document.findById(req.params.id);
    if (!doc) return res.status(404).json({ error: 'Document not found' });
    if (doc.userId.toString() !== req.user.id) return res.status(401).json({ error: 'Not authorized' });

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="Analysis_${doc.title.replace(/[^a-zA-Z0-9]/g, '_')}.pdf"`);

    const pdf = new PDFDocument({ margin: 50 });
    pdf.pipe(res);

    // Title
    pdf.fontSize(20).text(`Analysis: ${doc.title}`, { align: 'center' });
    pdf.moveDown();
    
    const insights = doc.insights || {};

    // Domain & Date
    pdf.fontSize(12).fillColor('gray').text(`Domain: ${insights.domain || 'N/A'}`);
    pdf.text(`Generated: ${new Date(doc.createdAt).toLocaleDateString()}`);
    pdf.moveDown(2);

    // Helper function for sections
    const addSection = (title, content) => {
        if (!content || (Array.isArray(content) && content.length === 0)) return;
        pdf.fontSize(14).fillColor('blue').text(title, { underline: true });
        pdf.moveDown(0.5);
        pdf.fontSize(11).fillColor('black');
        
        if (Array.isArray(content)) {
            content.forEach(item => {
                pdf.text(`• ${sanitizeForPDF(item)}`);
            });
        } else {
            pdf.text(sanitizeForPDF(content), { align: 'justify' });
        }
        pdf.moveDown();
    };

    addSection('Abstract Summary', insights.abstract);
    addSection('Problem Statement', insights.problemStatement);
    addSection('Methodology', insights.methodology);
    addSection('Research Objectives', insights.objectives);
    addSection('Key Findings', insights.keyFindings);
    addSection('Conclusion', insights.conclusion);
    addSection('Research Gap', insights.researchGap);
    addSection('Limitations', insights.limitations);
    addSection('Future Scope', insights.futureScope);
    
    if (insights.keywords && insights.keywords.length > 0) {
        addSection('Keywords', insights.keywords.join(', '));
    }

    pdf.end();
  } catch (err) {
    console.error('PDF Export Error:', err);
    res.status(500).json({ error: 'Failed to generate PDF' });
  }
});

router.get('/:id/docx', auth, async (req, res) => {
  try {
    const doc = await Document.findById(req.params.id);
    if (!doc) return res.status(404).json({ error: 'Document not found' });
    if (doc.userId.toString() !== req.user.id) return res.status(401).json({ error: 'Not authorized' });

    const insights = doc.insights || {};

    const createHeading = (text) => new Paragraph({
        text,
        heading: HeadingLevel.HEADING_1,
        spacing: { before: 240, after: 120 }
    });

    const createContent = (content) => {
        if (!content) return [new Paragraph({ text: '' })];
        if (Array.isArray(content)) {
            return content.map(item => new Paragraph({ text: item, bullet: { level: 0 } }));
        }
        return [new Paragraph({ text: content })];
    };

    const sections = [];
    
    // Add Title
    sections.push(new Paragraph({
        text: `Analysis: ${doc.title}`,
        heading: HeadingLevel.TITLE,
        spacing: { after: 200 }
    }));

    const addSectionToDoc = (title, content) => {
        if (!content || (Array.isArray(content) && content.length === 0)) return;
        sections.push(createHeading(title));
        sections.push(...createContent(content));
    };

    addSectionToDoc('Abstract Summary', insights.abstract);
    addSectionToDoc('Problem Statement', insights.problemStatement);
    addSectionToDoc('Methodology', insights.methodology);
    addSectionToDoc('Research Objectives', insights.objectives);
    addSectionToDoc('Key Findings', insights.keyFindings);
    addSectionToDoc('Conclusion', insights.conclusion);
    addSectionToDoc('Research Gap', insights.researchGap);
    addSectionToDoc('Limitations', insights.limitations);
    addSectionToDoc('Future Scope', insights.futureScope);

    const docxDoc = new DocxDocument({
        sections: [{ properties: {}, children: sections }]
    });

    const b64string = await Packer.toBase64String(docxDoc);
    const buffer = Buffer.from(b64string, 'base64');

    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document');
    res.setHeader('Content-Disposition', `attachment; filename="Analysis_${doc.title.replace(/[^a-zA-Z0-9]/g, '_')}.docx"`);
    res.send(buffer);
  } catch (err) {
    console.error('DOCX Export Error:', err);
    res.status(500).json({ error: 'Failed to generate DOCX' });
  }
});

module.exports = router;
