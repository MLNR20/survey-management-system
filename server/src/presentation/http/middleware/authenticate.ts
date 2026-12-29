import type { Request, RequestHandler } from "express";
import type { TokenService } from "../../../application/ports/token-service.js";
import { UnauthorizedError } from "../../../domain/errors.js";

/** The token in `Authorization: Bearer <token>`, if there is one. */
export function bearerToken(req: Request): string | null {
  const [scheme, token] = (req.get("authorization") ?? "").split(" ");
  return scheme?.toLowerCase() === "bearer" && token ? token : null;
}

/**
 * Requires `Authorization: Bearer <access token>`; on success exposes the caller as `res.locals.userId`.
 * Apply it per router/route (e.g. `router.use(authenticate)`) to protect endpoints.
 */
export function createAuthenticate(tokens: TokenService): RequestHandler {
  return async (req, res, next) => {
    const token = bearerToken(req);
    if (!token) {
      throw new UnauthorizedError("Missing bearer token");
    }
    const { userId } = await tokens.verifyAccessToken(token);
    res.locals.userId = userId;
    next();
  };
}
