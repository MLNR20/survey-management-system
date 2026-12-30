import type { JsonValue } from "../../domain/entities/audit-log.js";
import type { AuditLogRepository } from "../../domain/repositories/audit-log-repository.js";

/**
 * Values under keys like these (password, refreshToken, ...) are never stored. Neither are survey
 * answers, which can be personal and are already kept with their response.
 */
const SECRET_KEY = /password|token|secret|authorization|cookie|^answers$/i;
const MAX_DEPTH = 10;

/**
 * The database rejects JSON holding a null character or half of a surrogate pair, which would
 * lose the whole entry.
 */
const storable = (text: string) => text.replace(/\u0000|\p{Surrogate}/gu, "");

/** A copy of a request body that is safe to keep. */
function sanitize(value: JsonValue, depth = 0): JsonValue {
  if (typeof value === "string") return storable(value);
  if (value === null || typeof value !== "object") return value;
  if (depth >= MAX_DEPTH) return "[too deeply nested]";
  if (Array.isArray(value)) return value.map((item) => sanitize(item, depth + 1));
  return Object.fromEntries(
    Object.entries(value).map(([key, item]) => [
      storable(key),
      SECRET_KEY.test(key) ? "[redacted]" : sanitize(item, depth + 1),
    ]),
  );
}

export interface AuditedRequest {
  method: string;
  /** Without the query string. */
  path: string;
  body: JsonValue;
  statusCode: number;
  userId: number | null;
}

export class RecordAuditLog {
  constructor(private readonly auditLogs: AuditLogRepository) {}

  async execute({ method, path, body, statusCode, userId }: AuditedRequest): Promise<void> {
    await this.auditLogs.create({
      payload: { method, path: storable(path), body: sanitize(body) },
      statusCode,
      userId,
    });
  }
}
