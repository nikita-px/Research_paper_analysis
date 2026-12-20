const mongoose = require('mongoose');
const dotenv = require('dotenv');
const fs = require('fs');

dotenv.config({ path: '../backend/.env' });

const DocumentSchema = new mongoose.Schema({
  userId: mongoose.Schema.Types.ObjectId,
  title: String,
  originalFilename: String,
  textContent: String,
  insights: Object,
  createdAt: { type: Date, default: Date.now }
});

const Document = mongoose.model('Document', DocumentSchema);

async function run() {
  await mongoose.connect('mongodb://localhost:27017/research_analyzer');
  const doc = await Document.findOne({ textContent: /Holec/i });
  if (doc) {
    fs.writeFileSync('doc_start.txt', doc.textContent.substring(0, 8000));
    console.log('Dumped first 8000 chars of textContent to doc_start.txt');
  } else {
    console.log('Doc not found');
  }
  await mongoose.disconnect();
}
run();
