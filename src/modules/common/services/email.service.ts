import { Injectable } from '@nestjs/common';
import { MailerService } from '@nestjs-modules/mailer';

@Injectable()
export class EmailService {
  constructor(private readonly mailerService: MailerService) {}

  async sendForgetPasswordEmail(
    to: string,
    data: Record<string, unknown>,
  ): Promise<void> {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-member-access
    await this.mailerService.sendMail({
      to,
      subject: `Forget Password`,
      template: './forget-password-otp', // corresponds to forget-password-otp.hbs
      context: {
        ...data,
      },
    });
  }
}
