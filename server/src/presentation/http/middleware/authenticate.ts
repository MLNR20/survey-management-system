import type { RequestHandler } from "express";
import type { TokenService } from "../../../application/ports/token-service.js";
import { UnauthorizedError } from "../../../domain/errors.js";

/**
 * Requires `Authorization: Bearer <access token>`; on success exposes the caller as `res.locals.userId`.
 * Apply it per router/route (e.g. `router.use(authenticate)`) to protect endpoints.
 */
export function createAuthenticate(tokens: TokenService): RequestHandler {
  return async (req, res, next) => {
    const [scheme, token] = (req.get("authorization") ?? "").split(" ");
    if (scheme?.toLowerCase() !== "bearer" || !token) {
      throw new UnauthorizedError("Missing bearer token");
    }
    const { userId } = await tokens.verifyAccessToken(token);
    res.locals.userId = userId;
    next();
  };
}
