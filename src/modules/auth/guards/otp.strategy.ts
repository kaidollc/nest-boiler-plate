import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { Captions, IToken } from 'src/core';

@Injectable()
export class OtpStrategy extends PassportStrategy(
  Strategy,
  Captions.authentication.otpVerification,
) {
  constructor(private configService: ConfigService) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: configService.get<string>('JWT_SECRET') || '',
    });
  }

  validate(otpVerificationPayload: IToken) {
    if (
      otpVerificationPayload.purpose !== Captions.authentication.otpVerification
    ) {
      Logger.debug(Captions.authentication.otpVerification);
      throw new Error('Invalid token');
    }
    return otpVerificationPayload;
  }
}
