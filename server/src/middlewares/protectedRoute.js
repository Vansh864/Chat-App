import { AppError } from "../utils/AppError.js";

export const protectedRoute = (req, res, next) => {
  if (!req.session || !req.session.userId)
    throw new AppError("Unauthorized", 401, true, "Unauthorized");

  next();
};
