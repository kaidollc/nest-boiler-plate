// src/dev/dev.controller.ts
import {
  Body,
  Controller,
  HttpStatus,
  Post,
  Res,
  UseGuards,
} from '@nestjs/common';
import { Response } from 'express';
import { createHmac } from 'crypto';
import { ConfigService } from '@nestjs/config';
import { Captions } from './core';
import { PasswordGeneratorGuard } from './modules/auth/guards';
import { PasswordService } from './modules/auth/services';

@Controller('dev')
export class DevController {
  constructor(
    private configService: ConfigService,
    private readonly passwordService: PasswordService,
  ) {}

  @Post('generate-attendance-headers')
  generateHeaders(
    @Body() body: Record<string, any>, // Dynamic request body
    @Res() res: Response,
  ) {
    if (Captions.workingEnvironment.isProduction()) {
      return res
        .status(HttpStatus.FORBIDDEN)
        .send(Captions.errorMessages.onlyAvailableInDevelopmentMode);
    }

    // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-call
    const apiKey = this.configService
      .get('ATTENDANCE_MACHINE_API_KEYS')
      // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
      ?.split(',')[0];

    const secret = this.configService.get(`HMAC_SECRET_${apiKey}`) as string;
    const timestamp = new Date().toISOString();

    const gqlBody = {
      // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-member-access
      query: body.query?.replace(/\s+/g, ' ').trim(), // Normalize whitespace
      // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
      variables: body.variables || {},
    };

    // Generate HMAC using the actual request body
    const hmac = createHmac('sha256', secret);
    hmac.update(JSON.stringify(gqlBody)); // Dynamic body
    hmac.update(timestamp);
    const signature = hmac.digest('hex');

    res.json({
      headers: {
        // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
        'x-api-key': apiKey ?? '',
        'x-signature': signature,
        'x-timestamp': timestamp,
      },
      requestBody: body, // Echo back for verification
    });
  }

  @UseGuards(PasswordGeneratorGuard)
  @Post('generate-password-hash')
  async generatePasswordHash(@Body() body: any) {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-argument, @typescript-eslint/no-unsafe-member-access
    return this.passwordService.generatePasswordHash(body['password']);
  }

  @UseGuards(PasswordGeneratorGuard)
  @Post('compare-password')
  async comparePassword(@Body() body: any) {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-argument, @typescript-eslint/no-unsafe-member-access
    return this.passwordService.comparePassword(
      // eslint-disable-next-line @typescript-eslint/no-unsafe-argument, @typescript-eslint/no-unsafe-member-access
      body['plainText'],
      // eslint-disable-next-line @typescript-eslint/no-unsafe-argument, @typescript-eslint/no-unsafe-member-access
      body['encryptedPassword'],
    );
  }
}
