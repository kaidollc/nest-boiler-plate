import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { Captions, IToken } from 'src/core';

@Injectable()
export class ForceChangePasswordStrategy extends PassportStrategy(
  Strategy,
  Captions.authentication.forceChangePassword,
) {
  constructor(private configService: ConfigService) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: configService.get<string>('JWT_SECRET') || '',
    });
  }

  validate(payload: IToken) {
    if (payload.purpose !== Captions.authentication.forceChangePassword) {
      Logger.debug(Captions.authentication.forceChangePassword);
      throw new Error('Unauthorized');
    }
    return payload;
  }
}
