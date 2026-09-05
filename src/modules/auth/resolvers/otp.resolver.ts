import { Resolver, Mutation, Args } from '@nestjs/graphql';
import { VerifyOtpRequestDto } from '../dtos/verify-otp.request.dto';
import { ForgotPasswordByUsernameRequestDto } from '../dtos/forgot-password-by-username-request.dto';
import { OtpTokenService } from '../services/otp-token.service';
import { UsePipes, ValidationPipe } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Captions } from 'src/core/constants';

@Resolver()
export class OtpResolver {
  constructor(
    private readonly otpService: OtpTokenService,
    private readonly jwtService: JwtService,
  ) {}

  @Mutation(() => Boolean, {
    description:
      'Validate username and send a forgot password OTP email to the user email on record.',
  })
  @UsePipes(
    new ValidationPipe({
      transform: true,
      whitelist: true,
      forbidNonWhitelisted: true,
    }),
  )
  async forgotPasswordByUsername(
    @Args('input') input: ForgotPasswordByUsernameRequestDto,
  ): Promise<boolean> {
    await this.otpService.requestForgotPasswordOtpByUsername(input.username);
    return true;
  }

  // TODO check whether guard is needed here? as we are passing a token in this request.
  // @UseGuards(OtpGuard)
  @Mutation(() => String)
  async verifyOtp(
    // @CurrentUser() user: IToken, // extracted from JWT
    @Args('verifyOtpRequest') verifyOtpRequest: VerifyOtpRequestDto,
  ): Promise<string> {
    const userId = await this.otpService.verifyOtpCode(verifyOtpRequest);
    if (!userId) {
      throw new Error('Failed to verify OTP');
    }

    const resetPasswordJwtToken = await this.jwtService.signAsync(
      {
        username: verifyOtpRequest.username,
        userId: userId,
        purpose: Captions.authentication.forgotPassword,
      },
      { expiresIn: 5 * 60 }, // short-lived
    );
    return resetPasswordJwtToken;
  }
}
