import type { AuditLog, NewAuditLog } from "../../domain/entities/audit-log.js";
import type { AuditLogRepository } from "../../domain/repositories/audit-log-repository.js";
import type { PrismaClient } from "../../../generated/prisma/client.js";
import { PrismaCreateRepository } from "./prisma-crud-repository.js";

export class PrismaAuditLogRepository
  extends PrismaCreateRepository<AuditLog, NewAuditLog>
  implements AuditLogRepository
{
  constructor(db: PrismaClient) {
    super({
      create: async ({ data }) => (await db.auditLog.create({ data })) as AuditLog,
    });
  }
}
