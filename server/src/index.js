import express from "express";
import dotenv from "dotenv";
import cookieParser from "cookie-parser";

import connectDB from "./lib/db.js";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(express.json());
app.use(cookieParser());

try {
  await connectDB();
  app.listen(PORT, () => {
    console.log(`Server Started at: http://localhost:${PORT}`);
  });
} catch (e) {
  console.error(`Error Starting Server: ${e}`);
  process.exit(1);
}
