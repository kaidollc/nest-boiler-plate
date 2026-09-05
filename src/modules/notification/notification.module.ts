import { Module } from '@nestjs/common';
import { DatabaseModule } from '../../database/database.module';
import { FcmTokenService, NotificationService } from './services';
import { FcmTokenRepository, NotificationRepository } from './repositories';
import { AccessControlModule } from '../access-control/access-control.module';
import { CommonModule } from '../common/common.module';
import { NotificationResolver } from './resolvers/notification.resolver';

@Module({
  imports: [DatabaseModule, AccessControlModule, CommonModule],
  providers: [
    NotificationRepository,
    FcmTokenRepository,
    NotificationService,
    FcmTokenService,
    NotificationResolver,
  ],
  exports: [NotificationService, FcmTokenService],
})
export class NotificationModule {}
