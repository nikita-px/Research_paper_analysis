const mongoose = require('mongoose');
const Document = require('./models/Document');
const { analyzePaper } = require('./utils/ai');

mongoose.connect('mongodb://localhost:27017/research_analyzer').then(async () => {
  const docs = await Document.find({ 'insights.researchGap': { $regex: 'N/A' } });
  console.log('Found ' + docs.length + ' documents to reprocess.');

  for (let doc of docs) {
    console.log('Reprocessing: ' + doc.title);
    try {
      const insights = await analyzePaper(doc.textContent, 500);
      doc.insights = insights;
      await doc.save();
      console.log('Updated: ' + doc.title);
    } catch (e) {
      console.error('Failed: ' + doc.title, e);
    }
  }
  process.exit(0);
});
