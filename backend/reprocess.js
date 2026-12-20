const mongoose = require('mongoose');
const axios = require('axios');
require('dotenv').config();

const Document = require('./models/Document');

async function reprocess() {
  try {
    await mongoose.connect('mongodb://localhost:27017/research_analyzer');
    console.log("Connected to MongoDB.");

    const docs = await Document.find({ 'insights.classification': { $ne: 'Local NLP Extraction' } });
    console.log(`Found ${docs.length} old documents to reprocess with Python NLP.`);

    for (const doc of docs) {
      if (!doc.textContent) continue;
      
      console.log(`Reprocessing: ${doc.title}...`);
      try {
        const response = await axios.post('http://localhost:8000/analyze', { text: doc.textContent });
        const data = response.data;
        
        const keywords = data.keywords ? data.keywords.map(k => k[0]) : [];
        const abstract = data.important_sentences && data.important_sentences.length > 0 
          ? data.important_sentences.join(" ") 
          : "Summary not available (text might be too short for Python to extract important sentences).";

        doc.insights = {
          domain: "General Research",
          classification: "Local NLP Extraction",
          abstract: abstract,
          objectives: ["Extracted via Python Spacy"],
          problemStatement: "Extracted locally without AI.",
          methodology: "Local NLP pipeline used.",
          keyFindings: data.important_sentences || [],
          conclusion: "Processed via localhost:8000",
          researchGap: "N/A (Requires LLM)",
          futureScope: "N/A",
          limitations: "Basic NLP extraction only.",
          keywords: keywords,
          entities: {
            organizations: [],
            technologies: [],
            datasets: [],
            authors: []
          }
        };

        await doc.save();
        console.log(`✅ Successfully updated ${doc.title}`);
      } catch (err) {
        console.error(`❌ Failed to process ${doc.title}:`, err.message);
      }
    }

    console.log("Finished reprocessing!");
    process.exit(0);
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
}

reprocess();
