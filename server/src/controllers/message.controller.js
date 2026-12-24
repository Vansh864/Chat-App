import mongoose from "mongoose";
import Message from "../models/message.model.js";
import User from "../models/user.model.js";
import { AppError } from "../utils/AppError.js";

export const sendMessage = async (req, res) => {
  const { receiverId, text } = req.body ?? {};
  const senderId = req.session.userId;

  if (!receiverId)
    throw new AppError(
      "Receiver ID is required",
      400,
      true,
      "Receiver ID is required",
    );

  if (!mongoose.isValidObjectId(receiverId))
    throw new AppError("Invalid receiver", 400, true, "Invalid receiver");

  if (
    !text ||
    typeof text !== "string" ||
    text.trim().length <= 0 ||
    text.trim().length > 5000
  )
    throw new AppError("Invalid input", 400, true, "Invalid input");

  if (senderId.toString() === receiverId.toString())
    throw new AppError(
      "Sender and Receiver cannot be same",
      400,
      true,
      "Sender and Receiver cannot be same",
    );

  const receiver = await User.findById(receiverId);

  if (!receiver)
    throw new AppError(
      "Receiver doesn't exist",
      404,
      true,
      "Receiver doesn't exist",
    );

  const message = await Message.create({
    sender: senderId,
    receiver: receiverId,
    text: text.trim(),
  });

  return res.status(201).json({
    success: true,
    message: "Message created successfully",
    data: message,
  });
};
