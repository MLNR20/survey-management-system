import type { AuditLog, NewAuditLog } from "../entities/audit-log.js";
import type { CreateRepository } from "./crud-repository.js";

/** Port: the audit log is append-only, so entries can only be created. */
export type AuditLogRepository = CreateRepository<AuditLog, NewAuditLog>;
