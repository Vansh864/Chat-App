import { describe, it, expect } from "vitest";
import mongoose from "mongoose";
import Message from "./message.model.js";

describe("Message Model", () => {
  const senderId = new mongoose.Types.ObjectId();
  const receiverId = new mongoose.Types.ObjectId();

  const validMessage = {
    sender: senderId,
    receiver: receiverId,
    text: "Hello!",
  };

  it("should validate a valid message", async () => {
    // Arrange
    const message = new Message(validMessage);

    // Act & Assert
    await expect(message.validate()).resolves.toBeUndefined();
  });

  it("should reject a message without a sender", async () => {
    // Arrange
    const message = new Message({
      ...validMessage,
      sender: undefined,
    });

    // Act & Assert
    await expect(message.validate()).rejects.toMatchObject({
      errors: {
        sender: {
          kind: "required",
        },
      },
    });
  });

  it("should reject a message without a receiver", async () => {
    const message = new Message({
      ...validMessage,
      receiver: undefined,
    });

    // Act & Assert
    await expect(message.validate()).rejects.toMatchObject({
      errors: {
        receiver: {
          kind: "required",
        },
      },
    });
  });

  it("should reject a message without text", async () => {
    const message = new Message({
      ...validMessage,
      text: undefined,
    });

    // Act & Assert
    await expect(message.validate()).rejects.toMatchObject({
      errors: {
        text: {
          kind: "required",
        },
      },
    });
  });

  it("should reject a message with identical sender and receiver", async () => {
    const message = new Message({
      ...validMessage,
      receiver: senderId,
    });

    // Act & Assert
    await expect(message.validate()).rejects.toMatchObject({
      errors: {
        sender: {
          kind: "user defined",
        },
      },
    });
  });

  it("should reject text exceeding 5000 characters", async () => {
    const text = "a".repeat(5001);

    const message = new Message({
      ...validMessage,
      text,
    });

    // Act & Assert
    await expect(message.validate()).rejects.toMatchObject({
      errors: {
        text: {
          kind: "maxlength",
        },
      },
    });
  });

  it("should accept text of exact 5000 characters", async () => {
    const text = "a".repeat(5000);

    const message = new Message({
      ...validMessage,
      text,
    });

    // Act & Assert
    await expect(message.validate()).resolves.toBeUndefined();
  });

  it("should trim whitespace from text", async () => {
    const text = "    Check Message    ";
    const message = new Message({
      ...validMessage,
      text,
    });

    // Act & Assert
    expect(message.text).toBe("Check Message");
  });

  it("should reject only whitespace text", async () => {
    const text = "        ";
    const message = new Message({
      ...validMessage,
      text,
    });

    // Act & Assert
    await expect(message.validate()).rejects.toMatchObject({
      errors: {
        text: {
          kind: "required",
        },
      },
    });
  });
});
