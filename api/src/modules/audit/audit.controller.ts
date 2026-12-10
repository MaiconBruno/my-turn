import { Controller, Get, Query } from '@nestjs/common';
import { Roles } from '../../common/auth/decorators';
import { pageArgs, toPaged } from '../../common/pagination/pagination';
import { PrismaService } from '../../common/prisma/prisma.service';
import { ListAuditDto } from './dto/list-audit.dto';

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
      ...pageArgs(page),
      include: { actor: { select: { name: true } } },
    });
    const items = found.map(({ actor, ...log }) => ({ ...log, actorName: actor?.name ?? null }));
    return toPaged(items, total, page);
  }
}
