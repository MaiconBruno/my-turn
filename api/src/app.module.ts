import { type MiddlewareConsumer, Module, type NestModule } from '@nestjs/common';
import { AuthGuardsModule } from './common/auth/auth-guards.module';
import { ErrorsModule } from './common/errors/errors.module';
import { LoggingModule } from './common/logging/logging.module';
import { PrismaModule } from './common/prisma/prisma.module';
import { RequestIdMiddleware } from './common/logging/request-id.middleware';
import { AppConfigModule } from './config/config.module';
import { HealthModule } from './health/health.module';
import { AuditModule } from './modules/audit/audit.module';
import { AuthModule } from './modules/auth/auth.module';
import { InvitationsModule } from './modules/invitations/invitations.module';
import { PendingModule } from './modules/pending/pending.module';
import { ProfileModule } from './modules/profile/profile.module';
import { ResourcesModule } from './modules/resources/resources.module';
import { SettingsModule } from './modules/settings/settings.module';
import { TeamsModule } from './modules/teams/teams.module';
import { UsersModule } from './modules/users/users.module';
import { JobsModule } from './modules/jobs/jobs.module';
import { NotificationsModule } from './modules/notifications/notifications.module';
import { ReservationsModule } from './modules/reservations/reservations.module';

@Module({
  imports: [
    AppConfigModule,
    LoggingModule,
    PrismaModule,
    ErrorsModule,
    AuthGuardsModule,
    AuthModule,
    AuditModule,
    InvitationsModule,
    UsersModule,
    TeamsModule,
    ResourcesModule,
    SettingsModule,
    PendingModule,
    ProfileModule,
    ReservationsModule,
    NotificationsModule,
    JobsModule,
    HealthModule,
  ],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer): void {
    consumer.apply(RequestIdMiddleware).forRoutes('*path');
  }
}
