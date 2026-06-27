import app from "./app";
import type { Env } from "./config/env";

export default {
  fetch(request: Request, env: Env, executionContext: ExecutionContext): Response | Promise<Response> {
    return app.fetch(request, env, executionContext);
  },
};
