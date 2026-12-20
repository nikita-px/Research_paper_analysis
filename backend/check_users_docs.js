const mongoose = require('mongoose');
const dotenv = require('dotenv');
dotenv.config();

mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/research_analyzer')
  .then(async () => {
    console.log("Checking relations...");
    const users = await mongoose.connection.db.collection('users').find().toArray();
    console.log("Users in DB:");
    users.forEach(u => console.log(`- ID: ${u._id}, Name: ${u.name}, Email: ${u.email}`));
    
    const docs = await mongoose.connection.db.collection('documents').find().toArray();
    console.log("Documents in DB:");
    docs.forEach(d => console.log(`- ID: ${d._id}, Title: ${d.title}, UserId: ${d.userId}`));
    
    mongoose.connection.close();
  });
