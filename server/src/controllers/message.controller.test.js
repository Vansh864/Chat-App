import { describe, it, expect, vi, beforeEach } from "vitest";
import mongoose from "mongoose";

import { sendMessage } from "./message.controller.js";
import Message from "../models/message.model.js";
import User from "../models/user.model.js";

vi.mock("../models/message.model.js", () => ({
  default: {
    create: vi.fn(),
  },
}));

vi.mock("../models/user.model.js", () => ({
  default: {
    findById: vi.fn(),
  },
}));

describe("Send Message Controller", () => {
  const senderId = new mongoose.Types.ObjectId().toString();
  const receiverId = new mongoose.Types.ObjectId().toString();

  const validBody = {
    receiverId,
    text: "Hello, how are you?",
  };

  let req;
  let res;

  beforeEach(() => {
    vi.resetAllMocks();

    req = {
      body: { ...validBody },
      session: {
        userId: senderId,
      },
    };

    res = {
      status: vi.fn().mockReturnThis(),
      json: vi.fn(),
    };
  });

  it("should create a message successfully", async () => {
    const message = {
      sender: senderId,
      receiver: receiverId,
      text: "Hello, how are you?",
    };

    const receiver = { _id: receiverId };

    Message.create.mockResolvedValue(message);
    User.findById.mockResolvedValue(receiver);

    await sendMessage(req, res);

    expect(User.findById).toHaveBeenCalledWith(receiverId);
    expect(Message.create).toHaveBeenCalledWith(message);
    expect(res.status).toHaveBeenCalledWith(201);
    expect(res.json).toHaveBeenCalledWith({
      success: true,
      message: "Message created successfully",
      data: message,
    });
  });

  it("should throw an error when receiver ID is missing", async () => {
    req.body.receiverId = undefined;

    await expect(sendMessage(req, res)).rejects.toMatchObject({
      statusCode: 400,
      isOperational: true,
      publicMessage: "Receiver ID is required",
    });

    expect(User.findById).not.toHaveBeenCalled();
    expect(Message.create).not.toHaveBeenCalled();
  });

  it("should throw an error when receiver ID is invalid", async () => {
    req.body.receiverId = 123;

    await expect(sendMessage(req, res)).rejects.toMatchObject({
      statusCode: 400,
      isOperational: true,
      publicMessage: "Invalid receiver",
    });

    expect(User.findById).not.toHaveBeenCalled();
    expect(Message.create).not.toHaveBeenCalled();
  });

  it("should throw an error when text is missing", async () => {
    req.body.text = undefined;

    await expect(sendMessage(req, res)).rejects.toMatchObject({
      statusCode: 400,
      isOperational: true,
      publicMessage: "Invalid input",
    });

    expect(User.findById).not.toHaveBeenCalled();
    expect(Message.create).not.toHaveBeenCalled();
  });

  it("should throw an error when text is not a string", async () => {
    req.body.text = 123;

    await expect(sendMessage(req, res)).rejects.toMatchObject({
      statusCode: 400,
      isOperational: true,
      publicMessage: "Invalid input",
    });

    expect(User.findById).not.toHaveBeenCalled();
    expect(Message.create).not.toHaveBeenCalled();
  });

  it("should throw an error when text contains only whitespace", async () => {
    req.body.text = "    ";

    await expect(sendMessage(req, res)).rejects.toMatchObject({
      statusCode: 400,
      isOperational: true,
      publicMessage: "Invalid input",
    });

    expect(User.findById).not.toHaveBeenCalled();
    expect(Message.create).not.toHaveBeenCalled();
  });

  it("should throw an error when text exceeds 5000 characters", async () => {
    req.body.text = "a".repeat(5001);

    await expect(sendMessage(req, res)).rejects.toMatchObject({
      statusCode: 400,
      isOperational: true,
      publicMessage: "Invalid input",
    });

    expect(User.findById).not.toHaveBeenCalled();
    expect(Message.create).not.toHaveBeenCalled();
  });

  it("should create a message when text is exactly 5000 characters", async () => {
    req.body.text = "a".repeat(5000);

    const message = {
      sender: senderId,
      receiver: receiverId,
      text: req.body.text,
    };

    const receiver = { _id: receiverId };

    Message.create.mockResolvedValue(message);
    User.findById.mockResolvedValue(receiver);

    await sendMessage(req, res);

    expect(User.findById).toHaveBeenCalledWith(receiverId);
    expect(Message.create).toHaveBeenCalledWith(message);
    expect(res.status).toHaveBeenCalledWith(201);
    expect(res.json).toHaveBeenCalledWith({
      success: true,
      message: "Message created successfully",
      data: message,
    });
  });

  it("should not allow sending a message to yourself", async () => {
    req.body.receiverId = req.session.userId;

    await expect(sendMessage(req, res)).rejects.toMatchObject({
      statusCode: 400,
      isOperational: true,
      publicMessage: "Sender and Receiver cannot be same",
    });

    expect(User.findById).not.toHaveBeenCalled();
    expect(Message.create).not.toHaveBeenCalled();
  });

  it("should throw an error when receiver does not exist", async () => {
    User.findById.mockResolvedValue(null);

    await expect(sendMessage(req, res)).rejects.toMatchObject({
      statusCode: 404,
      isOperational: true,
      publicMessage: "Receiver doesn't exist",
    });

    expect(User.findById).toHaveBeenCalledWith(receiverId);
    expect(Message.create).not.toHaveBeenCalled();
  });

  it("should propagate database lookup errors", async () => {
    const dbError = new Error("Database Error");

    User.findById.mockRejectedValue(dbError);

    await expect(sendMessage(req, res)).rejects.toThrow(dbError);

    expect(User.findById).toHaveBeenCalledWith(receiverId);
    expect(Message.create).not.toHaveBeenCalled();
  });

  it("should propagate message creation errors", async () => {
    const messageError = new Error("Message Error");

    const receiver = { _id: receiverId };

    const message = {
      sender: senderId,
      receiver: receiverId,
      text: req.body.text,
    };

    User.findById.mockResolvedValue(receiver);
    Message.create.mockRejectedValue(messageError);

    await expect(sendMessage(req, res)).rejects.toThrow(messageError);

    expect(User.findById).toHaveBeenCalledWith(receiverId);
    expect(Message.create).toHaveBeenCalledWith(message);
  });

  it("should trim text before saving", async () => {
    req.body.text = "    Test Message   ";

    const receiver = { _id: receiverId };

    const message = {
      sender: senderId,
      receiver: receiverId,
      text: "Test Message",
    };

    User.findById.mockResolvedValue(receiver);
    Message.create.mockResolvedValue(message);

    await sendMessage(req, res);

    expect(User.findById).toHaveBeenCalledWith(receiverId);
    expect(Message.create).toHaveBeenCalledWith(message);
    expect(res.status).toHaveBeenCalledWith(201);
    expect(res.json).toHaveBeenCalledWith({
      success: true,
      message: "Message created successfully",
      data: message,
    });
  });
});
