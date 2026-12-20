const mongoose = require('mongoose');

const DocumentSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  title: {
    type: String,
    required: true
  },
  originalFilename: {
    type: String,
    required: true
  },
  textContent: {
    type: String,
    required: true
  },
  insights: {
    domain: String,
    abstract: String,
    summary: String,
    objectives: [String],
    problemStatement: String,
    researchProblem: String,
    methodology: String,
    keyFindings: [String],
    conclusion: String,
    researchGap: String,
    futureScope: String,
    limitations: String,
    keywords: [String],
    classification: String,
    detailedSummary: String,
    technologiesUsed: [String],
    resultsAnalysis: String,
    chartData: [{
      name: String,
      value: Number
    }],
    sectionWiseExplanation: [{
      section: String,
      explanation: String
    }],
    entities: {
      organizations: [String],
      technologies: [String],
      datasets: [String],
      authors: [String]
    },
    metadata: {
      classification: String,
      source: String
    }
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Document', DocumentSchema);
