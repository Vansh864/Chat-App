import mongoose from "mongoose";

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI);
    console.log(`Mongoose connected at: ${conn.connection.host}`);
  } catch (e) {
    throw new Error(`Database connection failed`, { cause: e });
  }
};

export default connectDB;
