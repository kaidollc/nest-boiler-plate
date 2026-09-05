import {
  Injectable,
  CanActivate,
  ExecutionContext,
  UnauthorizedException,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import { GqlExecutionContext } from '@nestjs/graphql';
import { createHmac } from 'crypto';
import { ConfigService } from '@nestjs/config';
import { Request } from 'express';

@Injectable()
export class HmacAuthGuard implements CanActivate {
  constructor(private readonly configService: ConfigService) {}

  canActivate(context: ExecutionContext): boolean {
    const ctx = GqlExecutionContext.create(context);
    // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-assignment
    const request: Request = ctx.getContext().req;
    if (!request) throw new UnauthorizedException('Bad request');
    // Extract headers
    const apiKey = request.headers['x-api-key'] as string;
    const signature = request.headers['x-signature'] as string;
    const timestamp = request.headers['x-timestamp'] as string;

    // Validate headers exist
    if (!apiKey || !signature || !timestamp) {
      throw new HttpException(
        'Missing authentication',
        HttpStatus.FAILED_DEPENDENCY,
      );
    }

    // Validate API Key
    const validApiKeys = this.configService
      .get<string>('ATTENDANCE_MACHINE_API_KEYS')
      ?.split(',');

    if (!validApiKeys?.includes(apiKey)) {
      throw new HttpException('Invalid API key', HttpStatus.FAILED_DEPENDENCY);
    }

    // Validate timestamp (within 5 minutes)
    const requestTime = new Date(timestamp).getTime();
    //TODO create env var for HMAC timestamp minutes. For attendance-dump
    const hmacValidity = 5;
    if (Math.abs(Date.now() - requestTime) > hmacValidity * 60 * 1000) {
      throw new HttpException(
        'Request timestamp too old or new',
        HttpStatus.BAD_REQUEST,
      );
    }

    // Validate HMAC signature
    const secret =
      this.configService.get<string>(`HMAC_SECRET_${apiKey}`) || '';
    if (!secret?.length)
      throw new HttpException('Missing Keys', HttpStatus.FAILED_DEPENDENCY);
    const hmac = createHmac('sha256', secret);

    // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
    const body = request.body;
    const gqlBody = {
      // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-member-access
      query: body.query?.replace(/\s+/g, ' ').trim(),
      // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-member-access
      variables: body.variables || {},
    };
    // Include both the request body and timestamp in signature
    hmac.update(JSON.stringify(gqlBody));
    hmac.update(timestamp);

    const expectedSignature = hmac.digest('hex');
    console.log('signature', signature);
    console.log('expectedSignature', expectedSignature);

    if (signature !== expectedSignature) {
      throw new UnauthorizedException('Invalid request signature');
    }

    return true;
  }
}
