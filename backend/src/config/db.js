//db.js file is for mongodb connection and it is imported in server.js file.
const mongoose = require("mongoose");

const connectDB = async () => {
  const connStr = process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/warrantrack";
  try {
    const conn = await mongoose.connect(connStr);
    console.log(`MongoDB Connected: ${conn.connection.host} | DB: ${conn.connection.name}`);
    return conn;
  } catch (error) {
    console.error("FATAL: MongoDB Atlas connection failed:", error.message);
    process.exit(1); // Crash clearly — do NOT start without a database
  }
};

module.exports = connectDB;



