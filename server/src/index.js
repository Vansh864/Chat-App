import express from "express";
import dotenv from "dotenv";
import cookieParser from "cookie-parser";
import session from "express-session";
import MongoStore from "connect-mongo";

import connectDB from "./lib/db.js";
import apiRouter from "./routes/api.routes.js";
import { checkDBConnection } from "./middlewares/checkDBConnection.js";
import { errorHandler } from "./middlewares/errorHandler.js";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(
  session({
    secret: process.env.SESSION_SECRET,
    resave: false, // Prevents resaving unchanged sessions
    saveUninitialized: false, // Avoids creating empty sessions for unauthenticated users
    store: MongoStore.create({
      mongoUrl: process.env.MONGO_URI,
      collectionName: "sessions", // Optional: defaults to 'sessions'
      ttl: 7 * 24 * 60 * 60, // Optional: session lifetime in seconds (7 days)
    }),
    cookie: {
      httpOnly: true, // Blocks client-side JS from reading the cookie
      secure: process.env.NODE_ENV !== "production", // True requires HTTPS
      maxAge: 1000 * 60 * 60 * 24 * 7, // Cookie expiration in milliseconds (7 days)
    },
  }),
);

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
