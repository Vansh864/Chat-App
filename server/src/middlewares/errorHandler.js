import { AppError } from "../utils/AppError.js";

export const errorHandler = (err, req, res, next) => {
  let statusCode, message;
  if (err instanceof AppError && err.isOperational) {
    statusCode = err.statusCode;
    message = err.publicMessage;
  } else {
    statusCode = 500;
    message = "Internal Server Error";
    console.error(err);
  }

  return res.status(statusCode).json({ success: false, message });
};
