import { Context } from "hono";
import type { ContentfulStatusCode } from "hono/utils/http-status";

export interface SuccessResponse<T = unknown> {
  success: true;
  message: string;
  data: T;
}

export interface ErrorResponse {
  success: false;
  message: string;
  errors?: string[];
}

export function sendSuccess<T>(
  c: Context,
  data: T,
  message: string = "Success",
  statusCode: ContentfulStatusCode = 200
): Response {
  const response: SuccessResponse<T> = {
    success: true,
    message,
    data,
  };
  return c.json(response, statusCode);
}

export function sendError(
  c: Context,
  message: string,
  statusCode: ContentfulStatusCode = 500,
  errors?: string[]
): Response {
  const response: ErrorResponse = {
    success: false,
    message,
    ...(errors && errors.length > 0 ? { errors } : {}),
  };
  return c.json(response, statusCode);
}
