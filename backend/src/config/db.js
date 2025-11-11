// src/config/db.js
const mongoose = require('mongoose');
require('dotenv').config();

const connectDB = async () => {
  try {
    if (!process.env.MONGO_URI) {
      throw new Error('MONGO_URI is not defined in environment variables');
    }

    // Remove deprecated options - they're not needed in Mongoose 6+
    await mongoose.connect(process.env.MONGO_URI);
    console.log('✅ MongoDB connected successfully');
  } catch (err) {
    console.error('❌ MongoDB connection error:', err.message);
    
    // Provide helpful error messages
    if (err.message.includes('IP') || err.message.includes('whitelist')) {
      console.error('\n💡 Tip: Make sure your IP address is whitelisted in MongoDB Atlas:');
      console.error('   1. Go to MongoDB Atlas → Network Access');
      console.error('   2. Click "Add IP Address"');
      console.error('   3. Add your current IP or use 0.0.0.0/0 for development (not recommended for production)');
    } else if (err.message.includes('authentication')) {
      console.error('\n💡 Tip: Check your MongoDB connection string and credentials');
    }
    
    process.exit(1);
  }
};

module.exports = connectDB;