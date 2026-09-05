import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { UserService } from '../../user/services/user.service';
import { Captions } from '../../../core/constants';
import { User } from '../../../database/models';
import {
  AuthenticatedUserResponseDto,
  ForgotPasswordVerifyResponseDto,
  LoginRequestDto,
  LoginResponseDto,
} from '../dtos';
import { UserStatusEnum, IToken } from 'src/core';
import { PasswordService } from './password.service';
import { OtpTokenService } from './otp-token.service';
import { EnvironmentHelper } from 'src/core/constants/environment.helper';

@Injectable()
export class AuthService {
  forcePasswordResetExpiryTime = 5 * 60; // 5 minutes in seconds
  forgotPasswordJwtExpiry = 2 * 24 * 60 * 60; // 2 days in seconds

  constructor(
    private readonly userService: UserService,
    private readonly passwordService: PasswordService,
    private readonly otpTokenService: OtpTokenService,
    private jwtService: JwtService,
  ) {}

  async validateUser(
    username: string,
    pass: string,
    forChangePassword = false,
  ): Promise<User | null> {
    // find if user exist with this username
    const authUser = (
      await this.userService.findUserByUsername(username)
    )?.toJSON();
    if (!authUser) {
      return null;
    }

    // find if user password match
    const match = await this.passwordService.comparePassword(
      pass,
      authUser.password,
    ); //pass === pass; //await this.comparePassword(pass, user.password);

    if (!match) {
      console.log('pass do not match');
      await this.userService.recordFailedLoginAttempt(authUser.id!);

      // if password matching is not required in development env.
      // un-comment below line to work without password
      // if (Captions.workingEnvironment.isProduction())
      return null;
    }
    if (!forChangePassword) {
      const implementOTP = EnvironmentHelper.implementOTP();
      if (
        authUser.status === UserStatusEnum.passwordReset ||
        (implementOTP && !authUser.emailVerified)
      ) {
        return authUser;
      }

      // Check account status (e.g., locked)
      if (
        authUser.accountLockedUntil &&
        authUser.accountLockedUntil > new Date()
      ) {
        throw new Error(
          `Account is locked until ${authUser.accountLockedUntil.toDateString() + ' ' + authUser.accountLockedUntil.toTimeString()}.`,
        );
      }

      // Reset failed attempts on successful login
      if (authUser.failedAttempts && authUser.failedAttempts > 0) {
        await this.userService.resetFailedLoginAttempts(authUser.id!);
      }
    }

    // Exclude password before returning the user object
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { password, ...result } = authUser;
    return result as User; // Return user object without password
  }

  async login(input: LoginRequestDto): Promise<LoginResponseDto> {
    const user = await this.validateUser(input.username, input.password);
    if (!user) {
      throw new UnauthorizedException('Invalid credentials.');
    }

    if (EnvironmentHelper.implementOTP() && !user?.emailVerified) {
      const otpJwtToken = await this.jwtService.signAsync(
        {
          username: user?.username,
          userId: user?.id,
          purpose: Captions.authentication.otpVerification,
        },
        { expiresIn: this.forcePasswordResetExpiryTime }, // short-lived
      );
      return <LoginResponseDto>{
        accessToken: otpJwtToken,
        mfaRequired: false,
        forceEmailVerification: true,
      };
    }

    if (user?.status === UserStatusEnum.passwordReset) {
      const resetPasswordJwtToken = await this.jwtService.signAsync(
        {
          username: user?.username,
          userId: user?.id,
          purpose: Captions.authentication.forceChangePassword,
        },
        { expiresIn: this.forcePasswordResetExpiryTime }, // short-lived
      );

      return <LoginResponseDto>{
        accessToken: resetPasswordJwtToken,
        mfaRequired: false,
        forcePasswordReset: true,
      };
    }
    // Check if MFA is enabled
    const mfaEnabled = user.mfaEnabled === 1; // Assuming 0/1 for boolean

    // Payload for JWT
    const payload = <IToken>{
      username: user.username,
      userId: user.id,
      roleIds: user.UserRoleMappings?.map((m) => m.roleId) || [],
    };
    // Generate tokens
    const accessToken = await this.jwtService.signAsync(payload);
    // const refreshToken = this.jwtService.sign(payload, { expiresIn: '15d' }); // Example: 7 days expiry
    // Prepare user payload for response
    const userPayload: AuthenticatedUserResponseDto = {
      id: user.id!,
      username: user.username,
      email: user.email,
      roleIds: user.UserRoleMappings?.map((m) => m.roleId) || [],
      mfaEnabled: mfaEnabled,
      createdByType: user.createdByType,
      failedAttempts: user.failedAttempts,
      accountLockedUntil: user.accountLockedUntil,
      lastFailedAttempt: user.lastFailedAttempt,
      // mfaMethods: user
      status: <UserStatusEnum>user.status,
      Profile: user.Profile,
      UserRoleMappings: user.UserRoleMappings || [],
    };
    return {
      accessToken,
      // refreshToken,
      user: userPayload,
      mfaRequired: mfaEnabled && !user.mfaVerified, // MFA not required or already verified,
    };
  }

  // generateAccessToken() {
  //   return crypto.randomBytes(20).toString('hex');
  // }

  // async forceChangePassword(userId: number, newPassword: string) {
  //   const newPasswordHash = await this.generatePasswordHash(newPassword);
  //   await this.userService.changePassword(userId, newPasswordHash, true);
  // }

  /** Step 1: Validate email and request OTP for forgot password. OTP is assumed sent by email. */
  async forgotPasswordRequest(email: string): Promise<boolean> {
    return this.otpTokenService.requestForgotPasswordOtp(email);
  }

  /** Step 2: Verify OTP and return a short-lived JWT (2d) for the reset step. */
  async forgotPasswordVerifyOtp(
    email: string,
    code: string,
  ): Promise<ForgotPasswordVerifyResponseDto> {
    const { userId } = await this.otpTokenService.verifyOtpForForgotPassword(
      email,
      code,
    );
    const accessToken = await this.jwtService.signAsync(
      { userId, purpose: Captions.authentication.forgotPassword },
      { expiresIn: this.forgotPasswordJwtExpiry },
    );
    return { accessToken };
  }

  /** Step 3: Validate JWT and update password. */
  async forgotPasswordReset(
    userId: number,
    newPassword: string,
  ): Promise<boolean> {
    const hash = await this.passwordService.generatePasswordHash(newPassword);
    await this.userService.setPasswordFromForgotPassword(userId, hash);
    return true;
  }
}

export interface LoginUser {
  email: string;
  name: string;
  userTypeId: number;
  designationId: number;
}
