const dotenv = require('dotenv');
dotenv.config({ path: './config.env' });   // load env first

const mongoose = require('mongoose');
const app = require('./app');

const PORT = process.env.PORT || 3000;
const DB = process.env.DB;

const connectDB = async () => {
  try {
    await mongoose.connect(DB, {
 
      serverSelectionTimeoutMS: 10000,
      connectTimeoutMS: 10000,
    });

    console.log('Database connected successfully');
  } catch (err) {
    console.error('Database connection failed:', err.message);
    // Optional: exit so the process doesn’t keep running without a DB
    // process.exit(1);
  }
};

connectDB();

app.listen(PORT, () => {
  console.log(`App listening on port ${PORT}`);
});