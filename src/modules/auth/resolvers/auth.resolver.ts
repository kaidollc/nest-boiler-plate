import { Resolver, Mutation, Args, Int, Query } from '@nestjs/graphql';
import { AuthService } from '../services/auth.service';
import {
  forwardRef,
  Inject,
  UseGuards,
  UsePipes,
  ValidationPipe,
} from '@nestjs/common';
import {
  ForgotPasswordRequestDto,
  ForgotPasswordVerifyOtpDto,
  ForgotPasswordVerifyResponseDto,
  LoginRequestDto,
  LoginResponseDto,
  ResetPasswordResponseDto,
} from '../dtos';
import {
  ForcePasswordChangeGuard,
  ForgotPasswordGuard,
  JwtAuthGuard,
} from '../guards';
import { Public } from 'src/core/decorators/public-api.decorator';
import {
  CurrentUser,
  IToken,
  ITokenWithHelpers,
  UserStatusEnum,
} from '../../../core';
import { UserService } from '../../user/services/user.service';
import { RolesGuard } from 'src/modules/access-control/guards';
import { PasswordService } from '../services';

@Resolver()
export class AuthResolver {
  constructor(
    @Inject(forwardRef(() => AuthService))
    private readonly authService: AuthService,
    @Inject(forwardRef(() => UserService))
    private readonly userService: UserService,
    private readonly passwordService: PasswordService,
  ) {}

  @Public()
  @Mutation(() => Boolean, {
    description:
      'Step 1: Validate email and send OTP for forgot password. OTP is sent by email.',
  })
  @UsePipes(
    new ValidationPipe({
      transform: true,
      whitelist: true,
      forbidNonWhitelisted: true,
    }),
  )
  async forgotPasswordRequest(
    @Args('input') input: ForgotPasswordRequestDto,
  ): Promise<boolean> {
    return await this.authService.forgotPasswordRequest(input.email);
  }

  // @UseGuards(ForgotPasswordGuard)
  // eslint-disable-next-line @typescript-eslint/no-unsafe-return
  @Mutation(() => ForgotPasswordVerifyResponseDto, {
    description: 'Step 2: Verify OTP and get a JWT to reset password.',
  })
  @UsePipes(
    new ValidationPipe({
      transform: true,
      whitelist: true,
      forbidNonWhitelisted: true,
    }),
  )
  async forgotPasswordVerifyOtp(
    @Args('input') input: ForgotPasswordVerifyOtpDto,
  ): Promise<ForgotPasswordVerifyResponseDto> {
    return await this.authService.forgotPasswordVerifyOtp(
      /* eslint-disable @typescript-eslint/no-unsafe-member-access */
      input.email,
      /* eslint-disable @typescript-eslint/no-unsafe-member-access */
      input.code,
    );
  }

  @Mutation(() => Boolean, {
    description:
      'Step 3: Set new password. Requires JWT from step 2 in Authorization header.',
  })
  @UseGuards(ForgotPasswordGuard)
  async forgotPasswordReset(
    @CurrentUser() user: IToken,
    @Args('newPassword') newPassword: string,
  ): Promise<boolean> {
    return await this.authService.forgotPasswordReset(user.userId, newPassword);
  }

  @Mutation(() => Boolean, {
    description: 'Change password.',
  })
  @UseGuards(JwtAuthGuard)
  async changePassword(
    @CurrentUser() user: IToken,
    @Args('oldPassword') oldPassword: string,
    @Args('newPassword') newPassword: string,
  ): Promise<boolean> {
    const auth = await this.authService.validateUser(
      user.username || '',
      oldPassword,
      true,
    );
    if (!auth) {
      throw new Error('Old password is incorrect');
    }
    return await this.authService.forgotPasswordReset(user.userId, newPassword);
  }

  @Mutation(() => LoginResponseDto, {
    description: 'Logs in a user and returns authentication token',
  })
  @UsePipes(
    new ValidationPipe({
      transform: true,
      whitelist: true,
      forbidNonWhitelisted: true,
    }),
  )
  async login(
    @Args('loginRequest') input: LoginRequestDto,
  ): Promise<LoginResponseDto> {
    return this.authService.login(input);
  }

  @Mutation(() => Boolean)
  @UseGuards(ForcePasswordChangeGuard)
  async forceChangePassword(
    @CurrentUser() user: IToken, // extracted from JWT
    @Args('newPassword') newPassword: string,
  ): Promise<boolean> {
    //check whether user's status is set to passwordReset only then allow otherwise throw error
    const _user = await this.userService.findUserById(user.userId);
    if (!user || _user?.status !== UserStatusEnum.passwordReset) {
      throw new Error('User is not allowed/required to change password');
    }
    const encryptedPassword =
      await this.passwordService.generatePasswordHash(newPassword);
    await this.userService.changePassword(user.userId, encryptedPassword, true);
    return true;
  }

  // @SetMetadata('routeMetadata', 'resetPassword')
  @Mutation(() => ResetPasswordResponseDto)
  @UseGuards(JwtAuthGuard, RolesGuard)
  async resetPassword(
    @CurrentUser() user: ITokenWithHelpers,
    @Args('userId', { type: () => Int }) userId: number,
  ): Promise<ResetPasswordResponseDto> {
    const plainTextPassword = this.passwordService.generatePlainTextPassword({
      passwordLength: 10,
      includeLowercase: true,
      includeUppercase: true,
      includeNumbers: true,
      includeSymbols: true,
    });
    //TODO: do not allow saasadmin,tenant-admin password reset
    const encryptedPassword =
      await this.passwordService.generatePasswordHash(plainTextPassword);
    await this.userService.changePassword(userId, encryptedPassword, false);
    const userName = await this.userService.findUserNameById(userId);
    return <ResetPasswordResponseDto>{
      userName: userName || '',
      oneTimePassword: plainTextPassword,
    };
  }

  @Public()
  @Query(() => Boolean, {
    description: 'Check if a username is available for registration.',
  })
  async validateUsername(
    @Args('username', { type: () => String }) username: string,
  ): Promise<boolean> {
    await this.userService.validateUser(username);
    return true;
  }
  // add other auth mutations here later, e.g., register, refresh token, logout, MFA verification
  // @Mutation(() => AuthResponse)
  // async refreshToken(@Args('refreshToken') refreshToken: string) { ... }
}
