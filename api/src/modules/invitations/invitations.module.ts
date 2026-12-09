import { Module } from '@nestjs/common';
import { AuditModule } from '../audit/audit.module';
import { MailModule } from '../mail/mail.module';
import { InvitationLinksController, InvitationsController } from './invitations.controller';
import { InvitationsService } from './invitations.service';

@Module({
  imports: [AuditModule, MailModule],
  controllers: [InvitationsController, InvitationLinksController],
  providers: [InvitationsService],
})
export class InvitationsModule {}
