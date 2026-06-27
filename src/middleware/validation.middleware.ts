import { Context, Next } from "hono";
import { z } from "zod";
import { ValidationError } from "../utils/errors";

type ZodSchema = z.ZodObject<z.ZodRawShape> | z.ZodEffects<z.ZodObject<z.ZodRawShape>>;

export function validate(schema: ZodSchema) {
  return async (c: Context, next: Next) => {
    try {
      const body = await c.req.json();
      const result = schema.safeParse(body);

      if (!result.success) {
        const errors = result.error.errors.map(
          (e) => `${e.path.join(".")}: ${e.message}`
        );
        throw new ValidationError("Validation failed", errors);
      }

      c.set("validatedBody", result.data);
      await next();
    } catch (error) {
      if (error instanceof ValidationError) {
        throw error;
      }
      throw new ValidationError("Invalid request body");
    }
  };
}
