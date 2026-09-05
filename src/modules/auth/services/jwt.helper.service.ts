import { Injectable, UnauthorizedException } from '@nestjs/common';
import * as jwt from 'jsonwebtoken';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class JwtHelperService {
  constructor(private config: ConfigService) {}

  verifyToken(token?: string) {
    if (!token) throw new UnauthorizedException();

    try {
      console.log('in verifyToken', this.config.get('JWT_SECRET'));
      return jwt.verify(
        token.replace('Bearer ', ''),
        this.config.get('JWT_SECRET') ?? '',
        {
          ignoreExpiration: false,
        },
      );
    } catch (e: any) {
      console.log('in catch', e);

      throw new UnauthorizedException();
    }
  }
}
