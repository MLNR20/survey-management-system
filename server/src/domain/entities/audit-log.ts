/** Anything that survives a round trip through JSON. */
export type JsonValue = string | number | boolean | null | JsonValue[] | { [key: string]: JsonValue };

export interface NewAuditLog {
  /** What is being recorded. The column is required, so not a bare `null`. */
  payload: Exclude<JsonValue, null>;
  /** HTTP status code of the response. */
  statusCode: number;
  /** Null when nobody was signed in. */
  userId: number | null;
}

export interface AuditLog extends NewAuditLog {
  id: number;
  createdAt: Date;
}
