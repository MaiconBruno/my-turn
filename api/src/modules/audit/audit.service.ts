import { Injectable } from '@nestjs/common';
import type { AuditArea, AuditType, Prisma } from '@prisma/client';
import { currentRequestId } from '../../common/logging/request-context';
import { PrismaService, type TransactionClient } from '../../common/prisma/prisma.service';
import { maskEmailsIn } from '../../common/privacy/mask-email';

export interface AuditEntry {
  type: AuditType;
  area: AuditArea;
  action: string;
  entity: string;
  actorId?: string;
  entityId?: string;
  details?: Record<string, unknown>;
}

@Injectable()
export class AuditService {
  constructor(private readonly prisma: PrismaService) {}

  /**
   * Grava um registro (RF77). Ação bem-sucedida passa o `tx` da própria ação; recusa e erro
   * gravam à parte. O e-mail sai mascarado de `details` (RNF30).
   */
  async record(entry: AuditEntry, tx: TransactionClient = this.prisma): Promise<void> {
    const details =
      entry.details &&
      (JSON.parse(maskEmailsIn(JSON.stringify(entry.details))) as Prisma.InputJsonValue);
    await tx.auditLog.create({ data: { ...entry, details, requestId: currentRequestId() } });
  }
}
