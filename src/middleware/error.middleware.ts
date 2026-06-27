import { Context } from "hono";
import type { ContentfulStatusCode } from "hono/utils/http-status";
import { AppError, ValidationError, DatabaseError } from "../utils/errors";
import type { ErrorResponse } from "../utils/response";

export function errorHandler(err: Error, c: Context): Response {
  if (err instanceof ValidationError) {
    const response: ErrorResponse = {
      success: false,
      message: err.message,
      errors: err.errors,
    };
    return c.json(response, err.statusCode as ContentfulStatusCode);
  }

  if (err instanceof AppError) {
    const response: ErrorResponse = {
      success: false,
      message: err.message,
    };
    return c.json(response, err.statusCode as ContentfulStatusCode);
  }

  if (err instanceof DatabaseError) {
    const response: ErrorResponse = {
      success: false,
      message: "An unexpected database error occurred",
    };
    return c.json(response, 500);
  }

  console.error("Unhandled error:", err);

  const response: ErrorResponse = {
    success: false,
    message:
      process.env.ENVIRONMENT === "development"
        ? err.message
        : "An unexpected error occurred",
  };

  return c.json(response, 500);
}
