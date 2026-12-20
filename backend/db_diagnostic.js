const mongoose = require('mongoose');
const dotenv = require('dotenv');
dotenv.config();

mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/research_analyzer')
  .then(async () => {
    console.log("Connected to MongoDB for schema diagnostic...");
    const docs = await mongoose.connection.db.collection('documents').find().toArray();
    console.log(`Total Documents to inspect: ${docs.length}`);
    
    let crashCandidates = [];
    docs.forEach((doc, idx) => {
      const insights = doc.insights || {};
      const problems = [];
      
      // Check arrays
      if (insights.objectives && !Array.isArray(insights.objectives)) {
        problems.push(`objectives is not an array: ${typeof insights.objectives}`);
      }
      if (insights.keyFindings && !Array.isArray(insights.keyFindings)) {
        problems.push(`keyFindings is not an array: ${typeof insights.keyFindings}`);
      }
      if (insights.keywords && !Array.isArray(insights.keywords)) {
        problems.push(`keywords is not an array: ${typeof insights.keywords}`);
      }
      
      // Check entities object
      if (insights.entities) {
        if (typeof insights.entities !== 'object') {
          problems.push(`entities is not an object: ${typeof insights.entities}`);
        } else {
          for (let key of ['organizations', 'technologies', 'datasets', 'authors']) {
            if (insights.entities[key] && !Array.isArray(insights.entities[key])) {
              problems.push(`entities.${key} is not an array: ${typeof insights.entities[key]}`);
            }
          }
        }
      }
      
      if (problems.length > 0) {
        crashCandidates.push({
          id: doc._id,
          title: doc.title,
          problems
        });
      }
    });
    
    console.log(`Inspection complete. Found ${crashCandidates.length} documents that could cause a frontend crash:`);
    console.log(JSON.stringify(crashCandidates, null, 2));
    mongoose.connection.close();
  })
  .catch(err => {
    console.error(err);
  });
