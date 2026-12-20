const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');
const { analyzePaper } = require('./utils/ai');

dotenv.config();

const DocumentSchema = new mongoose.Schema({
  userId: mongoose.Schema.Types.ObjectId,
  title: String,
  originalFilename: String,
  textContent: String,
  insights: Object,
  createdAt: { type: Date, default: Date.now }
});

const Document = mongoose.model('Document', DocumentSchema);

async function test() {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/research_analyzer');
    console.log('Connected to DB');
    const doc = await Document.findOne({ textContent: /Holec/i });
    if (!doc) {
      console.error('Test document not found in DB!');
      return;
    }
    console.log(`Analyzing document: ${doc.title}`);
    console.log('--- CALLING ANALYZEPAPER WITH 100 WORDS TARGET ---');
    const insights100 = await analyzePaper(doc.textContent, 100, null, { summaryStyle: 'academic' });
    console.log('INSIGHTS 100 FULL OBJECT:');
    console.log(JSON.stringify(insights100, null, 2));
    console.log('--------------------------------------------------');

    console.log('--- CALLING ANALYZEPAPER WITH 200 WORDS TARGET ---');
    const insights200 = await analyzePaper(doc.textContent, 200, null, { summaryStyle: 'academic' });
    console.log('INSIGHTS 200 FULL OBJECT:');
    console.log(JSON.stringify(insights200, null, 2));
    console.log('--------------------------------------------------');

    console.log('--- CALLING ANALYZEPAPER WITH 500 WORDS TARGET ---');
    const insights500 = await analyzePaper(doc.textContent, 500, null, { summaryStyle: 'academic' });
    console.log('INSIGHTS 500 FULL OBJECT:');
    console.log(JSON.stringify(insights500, null, 2));
    console.log('--------------------------------------------------');
  } catch (err) {
    console.error('Error in test:', err);
  } finally {
    await mongoose.disconnect();
  }
}

test();
