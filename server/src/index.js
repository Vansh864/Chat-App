import express from "express";
import dotenv from "dotenv";
import cookieParser from "cookie-parser";

import connectDB from "./lib/db.js";
import apiRouter from "./routes/api.routes.js";
import { checkDBConnection } from "./middlewares/checkDBConnection.js";
import { errorHandler } from "./middlewares/errorHandler.js";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(express.json());
app.use(cookieParser());

app.get("/health", (req, res) => {
  return res.status(200).json({ success: true, message: "Server is running" });
});

app.get("/ready", checkDBConnection, (req, res) => {
  return res
    .status(200)
    .json({ success: true, message: "Database is connected" });
});

app.use("/api", apiRouter);

app.use(errorHandler);

try {
  await connectDB();
  app.listen(PORT, () => {
    console.log(`Server Started at: http://localhost:${PORT}`);
  });
} catch (e) {
  console.error(`Error Starting Server: ${e}`);
  process.exit(1);
}
