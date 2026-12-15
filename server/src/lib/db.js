import mongoose from "mongoose";

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI);
    console.log(`Mongoose connected at: ${conn.connection.host}`);
  } catch (e) {
    console.log(`Error in db.js: ${e}`);
  }
};

export default connectDB;
