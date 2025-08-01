// config/db.js
const mongoose = require('mongoose');
const dotenv = require('dotenv');

// Load variabel dari .env
dotenv.config();

const uri = process.env.MONGODB_URI;

const clientOptions = {
  serverApi: {
    version: '1',
    strict: true,
    deprecationErrors: true,
  },
};

const connectDB = async () => {
  try {
    await mongoose.connect(uri, clientOptions);
    console.log("✅ MongoDB Atlas terkoneksi!");
  } catch (err) {
    console.error("❌ Gagal koneksi MongoDB:", err.message);
    process.exit(1);
  }
};

module.exports = connectDB;
