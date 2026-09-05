import { Module } from '@nestjs/common';
import { databaseProviders } from './database.providers';
import { ModelProviders } from './models.providers';

@Module({
  providers: [...databaseProviders, ...ModelProviders],
  exports: [...databaseProviders, ...ModelProviders],
})
export class DatabaseModule {}
