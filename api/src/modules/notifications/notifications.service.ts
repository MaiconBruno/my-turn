import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../common/prisma/prisma.service';
import { pageArgs, toPaged } from '../../common/pagination/pagination';

/**
 * Mudança de equipe da própria pessoa. Gerentes e colegas recebem o mesmo tipo de aviso sobre
 * quem mudou, mas não precisam confirmar (RF13).
 */
const ownTeamChange = (userId: string) =>
  ({ type: 'team_changed', payload: { path: ['userId'], equals: userId } }) as const;

@Injectable()
export class NotificationsService {
  constructor(private readonly prisma: PrismaService) {}

  /** RF42 e RF43: do mais novo ao mais antigo; o resumo usa os primeiros da primeira página. */
  async list(userId: string, page?: number) {
    const total = await this.prisma.notification.count({ where: { userId } });
    const items = await this.prisma.notification.findMany({
      where: { userId },
      select: { id: true, type: true, message: true, payload: true, readAt: true, createdAt: true },
      orderBy: [{ createdAt: 'desc' }, { id: 'asc' }],
      ...pageArgs(page),
    });
    return toPaged(items, total, page);
  }

  /** O popup de mudança de equipe fica aberto enquanto houver aviso sem confirmação (RF76). */
  async summary(userId: string) {
    const unread = await this.prisma.notification.count({ where: { userId, readAt: null } });
    const teamChange = await this.prisma.notification.findFirst({
      where: { userId, readAt: null, ...ownTeamChange(userId) },
      select: { id: true, message: true, createdAt: true },
      orderBy: { createdAt: 'desc' },
    });
    return { unread, teamChange };
  }

  /** Serve ao clique no aviso e à confirmação do popup. Só mexe no que é da própria pessoa. */
  async markRead(userId: string, id: string): Promise<void> {
    const target = await this.prisma.notification.findFirst({ where: { id, userId } });
    if (!target) return;
    const own = await this.prisma.notification.count({ where: { id, ...ownTeamChange(userId) } });
    await this.prisma.notification.updateMany({
      // Confirmar a mudança de equipe confirma também as mudanças anteriores.
      where: { userId, readAt: null, ...(own ? ownTeamChange(userId) : { id }) },
      data: { readAt: new Date() },
    });
  }

  /** "Marcar todas como lidas" não dispensa a confirmação da mudança de equipe (RF76). */
  async markAllRead(userId: string): Promise<void> {
    await this.prisma.notification.updateMany({
      where: { userId, readAt: null, NOT: ownTeamChange(userId) },
      data: { readAt: new Date() },
    });
  }
}
