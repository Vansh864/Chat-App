export class AppError extends Error {
  constructor(
    message,
    statusCode,
    isOperational = true,
    publicMessage = "Something went wrong",
  ) {
    super(message);
    this.name = "AppError";
    this.statusCode =
      Number.isInteger(statusCode) && statusCode >= 400 && statusCode <= 599
        ? statusCode
        : 500;
    this.isOperational = isOperational;
    this.publicMessage = publicMessage ? publicMessage : "Something went wrong";

    if (Error.captureStackTrace) {
      Error.captureStackTrace(this, this.constructor);
    }
  }
}
