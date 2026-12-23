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
        "user already exists",
        409,
        true,
        "user already exists",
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
      throw new AppError("Duplicate email", 409, true, "user already exists");
    }

    throw e;
  }
};
