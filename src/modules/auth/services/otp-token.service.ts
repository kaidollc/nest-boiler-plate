import { BadRequestException, HttpException, Injectable } from '@nestjs/common';
import { OtpTokenRepository } from '../repositories/otp-token.repository';
import { OtpToken } from '../../../database/models';
import { VerifyOtpRequestDto } from '../dtos';
import { UserService } from 'src/modules/user/services';
import { EmailService } from '../../common/services/email.service';
import { Transaction } from 'sequelize';
import { Captions } from 'src/core';

@Injectable()
export class OtpTokenService {
  constructor(
    private readonly otpTokenRepository: OtpTokenRepository,
    private readonly userService: UserService,
    private readonly emailService: EmailService,
  ) {}

  /**
   * Request OTP for forgot password. Validates email, generates and saves OTP,
   * and sends the OTP email.
   */
  async requestForgotPasswordOtp(email: string): Promise<boolean> {
    const user = await this.userService.findUserByEmail(email);
    if (!user?.id) {
      throw new BadRequestException('No account found with this email.');
    }
    const otpToken = await this.generateAndSaveOtpEntry(user.id, 'email');
    await this.emailService.sendForgetPasswordEmail(user.email || email, {
      otp: otpToken.code,
      username: user.username,
      environment: Captions.workingEnvironment.getWorkingEnvironment(),
    });
    return true;
  }

  async requestForgotPasswordOtpByUsername(username: string): Promise<boolean> {
    const user = await this.userService.findUserByUsername(username);
    if (!user?.id) {
      throw new BadRequestException('No account found with this username.');
    }
    const userEmail = user.email;
    if (!userEmail) {
      throw new BadRequestException('User does not have an email address.');
    }

    const otpToken = await this.generateAndSaveOtpEntry(user.id, 'email');
    await this.emailService.sendForgetPasswordEmail(userEmail, {
      otp: otpToken.code,
      environment: Captions.workingEnvironment.getWorkingEnvironment(),
    });
    return true;
  }

  /**
   * Verify OTP for forgot password. Does NOT mark email as verified.
   * Returns userId on success.
   */
  async verifyOtpForForgotPassword(
    email: string,
    code: string,
  ): Promise<{ userId: number }> {
    const user = await this.userService.findUserByEmail(email);
    if (!user?.id) {
      throw new BadRequestException('No account found with this email.');
    }
    const token = (await this.otpTokenRepository.findByUser(user.id))?.toJSON();
    if (!token) {
      throw new BadRequestException('Invalid or expired OTP.');
    }
    if (
      token.code !== code ||
      token.type !== 'email' ||
      token.verified ||
      new Date() > new Date(token.expiresAt)
    ) {
      await this.otpTokenRepository.update(
        { attempts: token.attempts + 1 },
        { where: { id: token.id } },
      );
      throw new BadRequestException('Invalid or expired OTP.');
    }
    await this.otpTokenRepository.update(
      { attempts: token.attempts + 1, verified: 1 },
      { where: { id: token.id } },
    );
    return { userId: user.id };
  }

  async generateAndSaveOtpEntry(
    userId: number,
    type: 'email' | 'phone',
    transaction?: Transaction,
  ): Promise<OtpToken> {
    const expiresAt = new Date();
    expiresAt.setMinutes(new Date().getMinutes() + 10);

    const otpCode = this.generateOtp();
    const otpData: Partial<OtpToken> = {
      userId,
      code: otpCode,
      type,
      expiresAt,
      verified: 0,
      attempts: 0,
    };
    //   status: UserStatusEnum.passwordReset,
    // }
    return this.otpTokenRepository.createOtpEntry(otpData, {
      ...(transaction && { transaction: transaction }),
    });
  }

  private generateOtp(): string {
    return Math.floor(100000 + Math.random() * 900000).toString();
  }

  async verifyOtpCode(
    // userId: number,
    verifyOtpRequest: VerifyOtpRequestDto,
  ): Promise<number | null> {
    const user = await this.userService.findUserByUsername(
      verifyOtpRequest.username,
    );
    if (!user) {
      throw new Error('User not found');
    }

    const token = await this.otpTokenRepository.findByUser(user.id!);
    if (!token) {
      console.error('no otp found for user: ' + user.id);
      throw new Error('Authentication failed');
    } else if (
      token.code !== verifyOtpRequest.code ||
      // token.type !== verifyOtpRequest.type ||
      token.verified ||
      new Date() > new Date(token.expiresAt)
    ) {
      await this.otpTokenRepository.update(
        {
          attempts: token.attempts + 1,
        },
        {
          where: { id: token.id },
        },
      );
      throw new Error('Invalid or expired otp');
    }
    const transaction =
      await this.otpTokenRepository.otpTokenModel.sequelize?.transaction();
    if (!transaction) {
      throw new Error('Failed to create transaction');
    }
    try {
      await this.otpTokenRepository.update(
        {
          attempts: token.attempts + 1,
          verified: 1,
        },
        {
          where: { id: token.id },
          transaction,
        },
      );
      await this.userService.markEmailAsVerified(user.id!);
      await transaction.commit();
    } catch (error) {
      await transaction?.rollback(); // Rollback on any error
      if (error instanceof HttpException) {
        throw error; // Re-throw custom HttpExceptions
      }
      // Log the error for debugging
      console.error(`Failed to verify otp:`, error);
      throw new Error(
        `Failed to verify otp: ${error || 'An unknown error occurred.'}`,
      );
    }

    return user.id!;
  }
}
