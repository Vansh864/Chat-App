export const errorHandler = (err, req, res, next) => {
  const statusCode =
    Number.isInteger(err.statusCode) &&
    err.statusCode <= 599 &&
    err.statusCode >= 400
      ? err.statusCode
      : 500;

  return res.status(statusCode).json({ success: false, message: err.message });
};
