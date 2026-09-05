import {
  Injectable,
  CanActivate,
  ExecutionContext,
  UnauthorizedException,
  HttpStatus,
  HttpException,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { Captions } from '../../../core';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class PasswordGeneratorGuard implements CanActivate {
  constructor(private configService: ConfigService) {}
  canActivate(
    context: ExecutionContext,
  ): boolean | Promise<boolean> | Observable<boolean> {
    if (Captions.workingEnvironment.isProduction()) {
      throw new HttpException(
        Captions.errorMessages.onlyAvailableInDevelopmentMode,
        HttpStatus.FORBIDDEN,
      );
    }
    // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
    const request = context.switchToHttp().getRequest();
    // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
    const passwordHash = request['headers']['x-p-hash'] as string;
    if (
      !passwordHash?.length ||
      this.configService.get<string>('pwdHash') !== passwordHash
    ) {
      throw new UnauthorizedException();
    }
    return true;
  }
}
