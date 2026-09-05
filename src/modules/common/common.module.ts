import { Global, Module } from '@nestjs/common';
import { DatabaseModule } from '../../database/database.module';
import { FtpService } from './services';
// import { ExportService } from './services/export.service';

@Global()
@Module({
  imports: [DatabaseModule],
  providers: [FtpService],
  exports: [FtpService],
})
export class CommonModule {}
