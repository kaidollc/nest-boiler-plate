import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { ConfigModule } from '@nestjs/config';
import { GqlConfigModule } from './modules/gql/gql-config.module';
import * as Joi from 'joi';
import { DevController } from './dev.controller';
import { Captions } from './core';
import { APP_FILTER } from '@nestjs/core';
import { MailerModule } from '@nestjs-modules/mailer';
import { HandlebarsAdapter } from '@nestjs-modules/mailer/adapters/handlebars.adapter';
import { join } from 'path';

import { GlobalExceptionFilter } from './core/filters';
import { PasswordGeneratorGuard } from './modules/auth/guards';
import { AuthModule } from './modules/auth/auth.module';
import { UserModule } from './modules/user/user.module';
import * as dotenv from 'dotenv';
import { AccessControlModule } from './modules/access-control/access-control.module';
import { NotificationModule } from './modules/notification/notification.module';

dotenv.config();

const devModules: any[] = [];
if (Captions.workingEnvironment.isDevelopment()) {
  devModules.push(DevController);
}
const workingEnvironment = Captions.workingEnvironment;

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
      validationSchema: Joi.object({
        // Optional variables with defaults
        API_PORT: Joi.number().positive().default(3000),
        NODE_ENV: Joi.string()
          .valid(
            workingEnvironment.development,
            workingEnvironment.production,
            workingEnvironment.staging,
          )
          .default(workingEnvironment.development),
        //required ?
        default_LocationId: Joi.number().positive().required(),
        implementAccountLockOnFailedAttempts: Joi.boolean().required(),
      }),
      validationOptions: {
        allowUnknown: true, // Allows other env variables not in schema
        abortEarly: false, // Shows all validation errors at once
      },
    }),
    GqlConfigModule,
    AuthModule,
    UserModule,
    AccessControlModule,
    NotificationModule,
    // eslint-disable-next-line @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-member-access
    MailerModule.forRoot({
      transport: {
        host: process.env.EMAIL_SMTP_HOST,
        port: process.env.EMAIL_SMTP_PORT,
        auth: {
          user: process.env.EMAIL_FROM_ADDRESS,
          pass: process.env.EMAIL_GOOGLE_APP_CODE,
        },
      },
      defaults: {
        from: `"${process.env.EMAIL_FROM_CAPTION}" <${process.env.EMAIL_FROM_ADDRESS}>`,
      },
      template: {
        dir: join(process.cwd(), 'templates'),
        // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-call
        adapter: new HandlebarsAdapter(), // optional, if you use .hbs templates
        options: {
          strict: true,
        },
      },
    }),
  ],
  // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
  controllers: [AppController, ...devModules],
  providers: [
    AppService,
    {
      provide: APP_FILTER,
      useClass: GlobalExceptionFilter,
    },
    PasswordGeneratorGuard,
  ],
})
export class AppModule {}
