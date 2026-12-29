import type { Request, RequestHandler } from "express";
import type { TokenService } from "../../../application/ports/token-service.js";
import type { RecordAuditLog } from "../../../application/use-cases/record-audit-log.js";
import { bearerToken } from "./authenticate.js";

/** Reads are not recorded. */
const AUDITED_METHODS = new Set(["POST", "PUT", "PATCH", "DELETE"]);

/** Who sent the request, on routes that do not require signing in. */
async function userIdFromToken(req: Request, tokens: TokenService): Promise<number | null> {
  const token = bearerToken(req);
  if (!token) return null;
  try {
    return (await tokens.verifyAccessToken(token)).userId;
  } catch {
    return null;
  }
}

/**
 * Records every request that changes something, once it has been answered. It never delays or
 * fails the request: a write that does not succeed is only reported to the console.
 */
export function createAuditRequests(recordAuditLog: RecordAuditLog, tokens: TokenService): RequestHandler {
  return (req, res, next) => {
    const { method, originalUrl } = req;
    if (AUDITED_METHODS.has(method)) {
      res.on("finish", () => {
        const record = async () => {
          await recordAuditLog.execute({
            method,
            path: originalUrl.split("?", 1)[0]!,
            body: req.body ?? null,
            statusCode: res.statusCode,
            // Set by `authenticate`, and by signing in, which has no token yet.
            userId: (res.locals.userId as number | undefined) ?? (await userIdFromToken(req, tokens)),
          });
        };
        record().catch((err: unknown) => console.error("Could not write the audit log", err));
      });
    }
    next();
  };
}
