import { Controller, Get, Query } from '@nestjs/common';
import { Roles } from '../../common/auth/decorators';
import { PrismaService } from '../../common/prisma/prisma.service';
import { ListAuditDto } from './dto/list-audit.dto';

export const AUDIT_PAGE_SIZE = 50;

/** UC23, RF45: só leitura, só para o admin. */
@Roles('admin')
@Controller('audit')
export class AuditController {
  constructor(private readonly prisma: PrismaService) {}

  @Get()
  async list(@Query() { type, area, page = 1 }: ListAuditDto) {
    const where = { type, area };
    const total = await this.prisma.auditLog.count({ where });
    const found = await this.prisma.auditLog.findMany({
      where,
      orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
      skip: (page - 1) * AUDIT_PAGE_SIZE,
      take: AUDIT_PAGE_SIZE,
      include: { actor: { select: { name: true } } },
    });
    const items = found.map(({ actor, ...log }) => ({ ...log, actorName: actor?.name ?? null }));
    return { items, total, page, pageSize: AUDIT_PAGE_SIZE };
  }
}
