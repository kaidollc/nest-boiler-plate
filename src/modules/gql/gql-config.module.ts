/* eslint-disable @typescript-eslint/no-unsafe-return */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
import { ApolloDriver, ApolloDriverConfig } from '@nestjs/apollo';
import { MiddlewareConsumer, Module, NestModule } from '@nestjs/common';
import { GraphQLModule } from '@nestjs/graphql';
import { AppResolver } from '../../app.controller';
import { Captions } from '../../core';
import { GraphQLUploadMiddleware } from './graphql-upload.middleware';
import { ConfigModule } from '@nestjs/config';
import { JwtHelperService } from '../auth/services';
import { JwtHelperSubscriptionModule } from '../auth/jwt-helper-subscription.module';

@Module({
  imports: [
    JwtHelperSubscriptionModule,
    GraphQLModule.forRootAsync<ApolloDriverConfig>({
      imports: [ConfigModule, JwtHelperSubscriptionModule],
      inject: [JwtHelperService],
      driver: ApolloDriver,
      useFactory: (jwtHelper: JwtHelperService) => ({
        autoSchemaFile: 'schema.gql',
        playground: !Captions.workingEnvironment.isProduction(),
        csrfPrevention: false,
        useGlobalPrefix: true,
        installSubscriptionHandlers: true,
        context: ({ req, extra }) => {
          // HTTP
          if (req) return { req, user: req.user };
          // WebSocket
          return { user: extra?.user };
        },
        subscriptions: {
          'graphql-ws': {
            onConnect: (ctx: any) => {
              console.log('graphql-ws connect');
              const token: string = ctx.connectionParams
                ?.Authorization as string;
              const user = jwtHelper.verifyToken(token);
              ctx.extra.user = user;
            },
          },
        },
      }),
    }),
  ],
  providers: [AppResolver],
})
export class GqlConfigModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(GraphQLUploadMiddleware).forRoutes('graphql');
  }
}
