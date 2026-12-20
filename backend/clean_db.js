const mongoose = require('mongoose');
mongoose.connect('mongodb://localhost:27017/research_analyzer').then(async () => {
  const db = mongoose.connection.db;
  const result = await db.collection('documents').deleteMany({ 'insights.abstract': /mock summary/i });
  console.log('Deleted mock documents:', result.deletedCount);
  process.exit(0);
});
