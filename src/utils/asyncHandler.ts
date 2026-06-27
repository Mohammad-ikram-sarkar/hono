import { Context } from "hono";

type Handler = (c: Context) => Promise<Response>;

export function asyncHandler(fn: Handler): Handler {
  return async (c: Context): Promise<Response> => {
    try {
      return await fn(c);
    } catch (error) {
      throw error;
    }
  };
}
