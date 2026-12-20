const mongoose = require('mongoose');

async function fixDB() {
  try {
    await mongoose.connect('mongodb://localhost:27017/research_analyzer');
    const db = mongoose.connection.db;
    
    // Find a valid user
    const users = await db.collection('users').find().toArray();
    if (users.length === 0) {
      console.error("No users found in database!");
      process.exit(1);
    }
    
    const realUserId = users[0]._id;
    console.log("Found real user:", realUserId);
    
    // Convert fake string ID back to ObjectId in case that's how it's stored
    // Actually the documents were uploaded with string "64d3b6f00f0f0f0f0f0f0f0f" or ObjectId.
    // Let's just update all documents to use the real user ID.
    const result = await db.collection('documents').updateMany({}, { $set: { userId: realUserId } });
    
    console.log(`Fixed ${result.modifiedCount} documents to belong to the real user!`);
    process.exit(0);
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
}

fixDB();
