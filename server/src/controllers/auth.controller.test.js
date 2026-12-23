import { describe, it, expect, vi, beforeEach } from "vitest";

import { registerUser } from "./auth.controller.js";
import User from "../models/user.model.js";
import bcrypt from "bcryptjs";

vi.mock("../models/user.model.js", () => ({
  default: {
    findOne: vi.fn(),
    create: vi.fn(),
  },
}));

vi.mock("bcryptjs", () => ({
  default: {
    genSalt: vi.fn(),
    hash: vi.fn(),
  },
}));

describe("registerUser", () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });

  // Reusable request helper
  const createRequest = (overrides = {}) => ({
    body: {
      name: "Vansh",
      email: "Vansh@example.com",
      password: "securePassword123",
      ...overrides,
    },
  });

  // Reusable response helper
  const createResponse = () => ({
    status: vi.fn().mockReturnThis(),
    json: vi.fn(),
  });

  it("should register a user successfully", async () => {
    const req = createRequest();
    const res = createResponse();

    User.findOne.mockResolvedValue(null);
    bcrypt.genSalt.mockResolvedValue("fakeSalt");
    bcrypt.hash.mockResolvedValue("fakeHashedPassword");

    const fakeUser = {
      _id: "user123",
      name: "Vansh",
      email: "vansh@example.com",
      password: "fakeHashedPassword",
    };

    User.create.mockResolvedValue(fakeUser);

    await registerUser(req, res);

    expect(User.findOne).toHaveBeenCalledWith({
      email: "vansh@example.com",
    });

    expect(bcrypt.genSalt).toHaveBeenCalledWith(12);

    expect(bcrypt.hash).toHaveBeenCalledWith("securePassword123", "fakeSalt");

    expect(User.create).toHaveBeenCalledWith({
      name: "Vansh",
      email: "vansh@example.com",
      password: "fakeHashedPassword",
    });

    expect(res.status).toHaveBeenCalledWith(201);

    expect(res.json).toHaveBeenCalledWith({
      success: true,
      message: "User Created Successfully",
      user: {
        _id: "user123",
        name: "Vansh",
        email: "vansh@example.com",
      },
    });
  });

  it("should throw 409 if email already exists", async () => {
    const req = createRequest();
    const res = createResponse();

    const existingUser = {
      _id: "user123",
      name: "Vansh",
      email: "vansh@example.com",
      password: "fakeHashedPassword",
    };

    User.findOne.mockResolvedValue(existingUser);

    await expect(registerUser(req, res)).rejects.toMatchObject({
      statusCode: 409,
      isOperational: true,
      publicMessage: "User already exists",
    });

    expect(User.findOne).toHaveBeenCalledWith({
      email: "vansh@example.com",
    });

    expect(bcrypt.genSalt).not.toHaveBeenCalled();
    expect(bcrypt.hash).not.toHaveBeenCalled();
    expect(User.create).not.toHaveBeenCalled();
  });

  it("should throw 409 if database detects duplicate email", async () => {
    const req = createRequest();
    const res = createResponse();

    const duplicateError = new Error("Duplicate key");
    duplicateError.code = 11000;

    User.findOne.mockResolvedValue(null);
    bcrypt.genSalt.mockResolvedValue("fakeSalt");
    bcrypt.hash.mockResolvedValue("hashedPassword");
    User.create.mockRejectedValue(duplicateError);

    await expect(registerUser(req, res)).rejects.toMatchObject({
      statusCode: 409,
      isOperational: true,
      publicMessage: "User already exists",
    });

    expect(User.findOne).toHaveBeenCalledWith({
      email: "vansh@example.com",
    });

    expect(bcrypt.genSalt).toHaveBeenCalledWith(12);

    expect(bcrypt.hash).toHaveBeenCalledWith("securePassword123", "fakeSalt");

    expect(User.create).toHaveBeenCalledWith({
      name: "Vansh",
      email: "vansh@example.com",
      password: "hashedPassword",
    });
  });

  it("should rethrow the original error when user creation fails", async () => {
    const req = createRequest();
    const res = createResponse();

    const normalError = new Error("Database error");

    User.findOne.mockResolvedValue(null);
    bcrypt.genSalt.mockResolvedValue("fakeSalt");
    bcrypt.hash.mockResolvedValue("hashedPassword");
    User.create.mockRejectedValue(normalError);

    await expect(registerUser(req, res)).rejects.toBe(normalError);

    expect(User.findOne).toHaveBeenCalledWith({
      email: "vansh@example.com",
    });

    expect(bcrypt.genSalt).toHaveBeenCalledWith(12);

    expect(bcrypt.hash).toHaveBeenCalledWith("securePassword123", "fakeSalt");

    expect(User.create).toHaveBeenCalledWith({
      name: "Vansh",
      email: "vansh@example.com",
      password: "hashedPassword",
    });
  });

  it("should rethrow the original error when finding a user fails", async () => {
    const req = createRequest();
    const res = createResponse();

    const normalError = new Error("Database error");

    User.findOne.mockRejectedValue(normalError);

    await expect(registerUser(req, res)).rejects.toBe(normalError);

    expect(User.findOne).toHaveBeenCalledWith({
      email: "vansh@example.com",
    });

    expect(bcrypt.genSalt).not.toHaveBeenCalled();
    expect(bcrypt.hash).not.toHaveBeenCalled();
    expect(User.create).not.toHaveBeenCalled();
  });

  it.each([
    ["missing", undefined],
    ["empty", ""],
    ["whitespace only", "   "],
  ])("rejects a %s name", async (_, name) => {
    const req = createRequest({ name });
    const res = createResponse();

    await expect(registerUser(req, res)).rejects.toMatchObject({
      statusCode: 400,
      isOperational: true,
      publicMessage: "Enter a valid name",
    });

    expect(User.findOne).not.toHaveBeenCalled();
    expect(bcrypt.genSalt).not.toHaveBeenCalled();
    expect(bcrypt.hash).not.toHaveBeenCalled();
    expect(User.create).not.toHaveBeenCalled();
  });

  it.each([
    ["missing", undefined],
    ["empty", ""],
    ["whitespace only", "   "],
    ["missing @", "vansh"],
    ["missing domain", "vansh@"],
    ["missing @ symbol", "vansh.com"],
  ])("rejects a %s email: %s", async (_, email) => {
    const req = createRequest({ email });
    const res = createResponse();

    await expect(registerUser(req, res)).rejects.toMatchObject({
      statusCode: 400,
      isOperational: true,
      publicMessage: "Enter a valid email",
    });

    expect(User.findOne).not.toHaveBeenCalled();
    expect(bcrypt.genSalt).not.toHaveBeenCalled();
    expect(bcrypt.hash).not.toHaveBeenCalled();
    expect(User.create).not.toHaveBeenCalled();
  });

  it.each([
    ["undefined", undefined],
    ["empty", {}],
    ["null", null],
  ])("should throw 400 if body is %s", async (_, body) => {
    const req = { body };
    const res = createResponse();

    await expect(registerUser(req, res)).rejects.toMatchObject({
      statusCode: 400,
      isOperational: true,
      publicMessage: "Enter a valid name",
    });

    expect(User.findOne).not.toHaveBeenCalled();
    expect(bcrypt.genSalt).not.toHaveBeenCalled();
    expect(bcrypt.hash).not.toHaveBeenCalled();
    expect(User.create).not.toHaveBeenCalled();
  });

  it.each([
    ["missing", undefined],
    ["empty", ""],
    ["whitespace only", "        "],
    ["short", "vansh"],
    ["non string", 12345678],
  ])("rejects a %s password: %s", async (_, password) => {
    const req = createRequest({ password });
    const res = createResponse();

    await expect(registerUser(req, res)).rejects.toMatchObject({
      statusCode: 400,
      isOperational: true,
      publicMessage: "Enter a valid password",
    });

    expect(User.findOne).not.toHaveBeenCalled();
    expect(bcrypt.genSalt).not.toHaveBeenCalled();
    expect(bcrypt.hash).not.toHaveBeenCalled();
    expect(User.create).not.toHaveBeenCalled();
  });

  it("should rethrow the original error when hashing fails", async () => {
    const req = createRequest();
    const res = createResponse();

    const error = new Error("Hashing Failed");

    User.findOne.mockResolvedValue(null);
    bcrypt.genSalt.mockResolvedValue("fakeSalt");
    bcrypt.hash.mockRejectedValue(error);

    await expect(registerUser(req, res)).rejects.toBe(error);

    expect(User.findOne).toHaveBeenCalledWith({
      email: "vansh@example.com",
    });

    expect(bcrypt.genSalt).toHaveBeenCalledWith(12);

    expect(bcrypt.hash).toHaveBeenCalledWith("securePassword123", "fakeSalt");

    expect(User.create).not.toHaveBeenCalled();
  });

  it("should rethrow the original error when salt generation fails", async () => {
    const req = createRequest();
    const res = createResponse();

    const error = new Error("Salt Generation failed");

    User.findOne.mockResolvedValue(null);
    bcrypt.genSalt.mockRejectedValue(error);

    await expect(registerUser(req, res)).rejects.toBe(error);

    expect(User.findOne).toHaveBeenCalledWith({
      email: "vansh@example.com",
    });

    expect(bcrypt.genSalt).toHaveBeenCalledWith(12);

    expect(bcrypt.hash).not.toHaveBeenCalled();
    expect(User.create).not.toHaveBeenCalled();
  });
});
