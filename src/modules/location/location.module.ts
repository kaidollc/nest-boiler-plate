import { Module } from '@nestjs/common';
import { DatabaseModule } from '../../database/database.module';
import { LocationService } from './services';
import { LocationResolver } from './resolvers';
import { AccessControlModule } from '../access-control/access-control.module';
import { CommonModule } from '../common/common.module';
import { LocationRepository } from './repositories';

@Module({
  imports: [DatabaseModule, AccessControlModule, CommonModule],
  providers: [LocationResolver, LocationRepository, LocationService],
  exports: [LocationService, LocationRepository],
})
export class LocationModule {}
