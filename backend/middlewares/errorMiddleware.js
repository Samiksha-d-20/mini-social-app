export const notFound = (req, res) =>
  res
    .status(404)
    .json({
      success: false,
      message: `Route not found: ${req.method} ${req.originalUrl}`,
    });
export const errorHandler = (err, req, res, next) => {
  console.error(err);
  if (err.code === 11000)
    return res
      .status(409)
      .json({
        success: false,
        message: "Email or username is already registered.",
      });
  if (err.name === "ValidationError")
    return res.status(400).json({ success: false, message: err.message });
  if (err.name === "CastError")
    return res
      .status(400)
      .json({ success: false, message: "Invalid resource ID." });
  const status =
    res.statusCode && res.statusCode !== 200
      ? res.statusCode
      : err.statusCode || 500;
  res
    .status(status)
    .json({ success: false, message: err.message || "Server error." });
};
