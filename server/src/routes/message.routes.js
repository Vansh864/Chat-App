import express from "express";
import { sendMessage } from "../controllers/message.controller.js";
import { protectedRoute } from "../middlewares/protectedRoute.js";

const messageRouter = express.Router();

messageRouter.post("/", protectedRoute, sendMessage);

export default messageRouter;
