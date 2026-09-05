import { forwardRef, Module } from '@nestjs/common';
import { PassportModule } from '@nestjs/passport';
import { JwtModule } from '@nestjs/jwt';
import {
  ForgotPasswordGuard,
  ForgotPasswordStrategy,
  JwtAuthGuard,
  JwtStrategy,
  OtpGuard,
  OtpStrategy,
} from './guards';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { AuthResolver, OtpResolver } from './resolvers';
import { AuthService, OtpTokenService, PasswordService } from './services';
import { EmailService } from '../common/services/email.service';
import { DatabaseModule } from '../../database/database.module';
import { ForcePasswordChangeGuard } from './guards';
import { ForceChangePasswordStrategy } from './guards/force-change-password.strategy';
import { OtpTokenRepository } from './repositories/otp-token.repository';
// import { RolePermissionBackendService } from '../access-control/services';
// import {
//   RolePermissionBackendRepository,
//   RouteBackendRepository,
// } from '../access-control/repositories';
import { UserModule } from '../user/user.module';
import { AccessControlModule } from '../access-control/access-control.module';

@Module({
  imports: [
    DatabaseModule,
    PassportModule.register({ defaultStrategy: 'user' }), // Optional: set default
    JwtModule.registerAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService) => {
        const jwtSecret = config.get<string>('JWT_SECRET');
        const jwtExpiry = config.get<number>('JWT_EXPIRY');
        if (!jwtSecret) {
          // This check is good, you could throw a more specific error here
          throw new Error(
            'JWT_SECRET environment variable is not defined or is empty.',
          );
        }

        return {
          secret: jwtSecret,
          signOptions: {
            expiresIn: jwtExpiry,
          },
        };
      },
    }),
    forwardRef(() => UserModule),
    forwardRef(() => AccessControlModule),
  ],
  providers: [
    AuthResolver,
    AuthService,
    JwtStrategy,
    JwtAuthGuard,
    ConfigService,
    ForcePasswordChangeGuard,
    ForceChangePasswordStrategy,
    ForgotPasswordGuard,
    ForgotPasswordStrategy,
    OtpResolver,
    OtpTokenRepository,
    OtpTokenService,
    EmailService,
    OtpGuard,
    OtpStrategy,
    // RolePermissionBackendService,
    // RolePermissionBackendRepository,
    // RouteBackendRepository,
    PasswordService,
  ],
  exports: [
    JwtAuthGuard, // Export the guard so other modules can use it
    JwtModule,
    ConfigService,
    AuthService,
    ForcePasswordChangeGuard,
    PasswordService,
    OtpTokenService,
  ],
})
export class AuthModule {}
