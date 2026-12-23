import bcrypt from "bcryptjs";

import { AppError } from "../utils/AppError.js";
import User from "../models/user.model.js";

export const registerUser = async (req, res) => {
  try {
    const { name, email, password } = req.body ?? {};

    if (typeof name !== "string" || !name || !name.trim())
      throw new AppError("Incomplete data", 400, true, "Enter a valid name");

    if (
      typeof email !== "string" ||
      !email ||
      !email.trim().match(/^[^\s@]+@[^\s@]+\.[^\s@]+$/)
    )
      throw new AppError("Incomplete data", 400, true, "Enter a valid email");

    if (
      typeof password !== "string" ||
      !password ||
      password.trim().length <= 0 ||
      password.length < 8
    )
      throw new AppError(
        "Incomplete data",
        400,
        true,
        "Enter a valid password",
      );

    const normalizedEmail = email.trim().toLowerCase();

    const isUserExist = await User.findOne({ email: normalizedEmail });

    if (isUserExist)
      throw new AppError(
        "User already exists",
        409,
        true,
        "User already exists",
      );

    const salt = await bcrypt.genSalt(12);
    const hashedPassword = await bcrypt.hash(password, salt);

    const user = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      password: hashedPassword,
    });

    return res.status(201).json({
      success: true,
      message: "User Created Successfully",
      user: { _id: user._id, name: user.name, email: user.email },
    });
  } catch (e) {
    if (e instanceof AppError) {
      throw e;
    }

    if (e.code === 11000) {
      throw new AppError("Duplicate email", 409, true, "User already exists");
    }

    throw e;
  }
};

export const loginUser = async (req, res) => {
  const { email, password } = req.body ?? {};

  if (
    typeof email !== "string" ||
    !email ||
    !email.trim().match(/^[^\s@]+@[^\s@]+\.[^\s@]+$/)
  )
    throw new AppError("Incomplete data", 400, true, "Enter a valid email");

  if (typeof password !== "string" || !password || password.trim().length <= 0)
    throw new AppError("Incomplete data", 400, true, "Enter a valid password");

  const normalizedEmail = email.trim().toLowerCase();

  const user = await User.findOne({ email: normalizedEmail }).select(
    "+password",
  );

  if (!user)
    throw new AppError(
      "Invalid email or password",
      401,
      true,
      "Invalid email or password",
    );

  const isPassCorrect = await bcrypt.compare(password, user.password);

  if (!isPassCorrect)
    throw new AppError(
      "Invalid email or password",
      401,
      true,
      "Invalid email or password",
    );

  req.session.userId = user._id;

  return res.status(200).json({
    success: true,
    message: "Login successful",
    user: { _id: user._id, name: user.name, email: user.email },
  });
};

export const logoutUser = async (req, res) => {
  res.clearCookie("connect.sid");

  return res.status(200).json({
    success: true,
    message: "Logout successful",
  });
};

export const getMe = async (req, res) => {
  const userId = req.session.userId;

  const user = await User.findById(userId);

  if (!user) throw new AppError("Unauthorized", 401, true, "Unauthorized");

  return res.status(200).json({
    success: true,
    message: "Got user successfully",
    user: { _id: user._id, name: user.name, email: user.email },
  });
};
