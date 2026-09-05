import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { Logger, ValidationPipe } from '@nestjs/common';
import * as bodyParser from 'body-parser';
import { TransformResponseInterceptor } from './core/interceptors/transform-response.interceptor';
import { RequestContextInterceptor } from './core/interceptors/request-context.interceptor';
import * as admin from 'firebase-admin';
import { ServiceAccount } from 'firebase-admin';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.enableCors();
  const globalPrefix = 'api';
  app.setGlobalPrefix(globalPrefix);
  app.useGlobalInterceptors(new RequestContextInterceptor());
  app.useGlobalInterceptors(new TransformResponseInterceptor());
  app.useGlobalPipes(new ValidationPipe());
  app.use(bodyParser.urlencoded({ extended: true }));
  app.use(bodyParser.json());
  app.enableCors({ origin: true });

  const adminConfig: ServiceAccount = {
    projectId: process.env.FB_NOTIFICATION_PROJECT_ID,
    privateKey:
      process.env.FB_NOTIFICATION_PRIVATE_KEY?.replace(/\\n/g, '\n') ??
      undefined,
    clientEmail: process.env.FB_NOTIFICATION_CLIENT_EMAIL,
  };

  // Initialize the firebase admin app
  // admin.initializeApp({
  //   credential: admin.credential.cert(adminConfig),
  //   // databaseURL: process.env.FB_NOTIFICATION_DB_URL,
  // });

  const port = process.env.API_PORT || 3333;
  await app.listen(port);
  Logger.log(
    `🚀 Application is running on: http://localhost:${port} url in ${process.env.NODE_ENV} mode`,
  );
}
bootstrap();
