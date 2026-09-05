import { Module } from '@nestjs/common';
import { JwtHelperService } from './services';
import { ConfigModule } from '@nestjs/config';

@Module({
  imports: [ConfigModule],
  providers: [JwtHelperService],
  exports: [JwtHelperService],
})
export class JwtHelperSubscriptionModule {}
