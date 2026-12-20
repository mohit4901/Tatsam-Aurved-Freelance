import { ENV } from "../config/env.js";

export class AppError extends Error {
  constructor(message, status = 400, code = "BAD_REQUEST") {
    super(message);
    this.status = status;
    this.code = code;
  }
}

export function notFoundHandler(req, res) {
  res.status(404).json({ error: `Route not found: ${req.method} ${req.originalUrl}` });
}

export function errorHandler(err, req, res, _next) {
  let status = err.status;
  let message = err.message;
  let code = err.code;

  if (!status) {
    if (err.name === "ValidationError" || err.name === "CastError") {
      status = 400;
      message = err.name === "CastError" ? "Invalid resource identifier" : err.message;
      code = "VALIDATION_ERROR";
    } else if (err.code === 11000) {
      status = 409;
      message = "Duplicate record conflict";
      code = "DUPLICATE_CONFLICT";
    } else {
      status = 500;
    }
  }

  if (status >= 500) {
    console.error(`[API ERROR] ${req.method} ${req.originalUrl}:`, err.message);
    if (ENV.IS_PROD) {
      message = "Internal server error";
    }
  }

  res.status(status).json({
    error: message || "Internal server error",
    ...(code ? { code } : {}),
  });
}
