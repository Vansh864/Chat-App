import mongoose from "mongoose";

export const checkDBConnection = (req, res, next) => {
  const isConnected = mongoose.connection.readyState === 1;
  if (!isConnected)
    return res
      .status(503)
      .json({
        success: false,
        message: "Service Temporarily down - Please Try Again Later",
      });
  next();
};
