import { Field, ObjectType } from '@nestjs/graphql';
import { AuthenticatedUserResponseDto } from './authenticated-user.response.dto';

@ObjectType()
export class LoginResponseDto {
  @Field(() => String, {
    description: 'JWT Access Token',
    nullable: false,
  })
  accessToken: string;

  //   @Field(() => String, {
  //     nullable: true,
  //     description: 'JWT Refresh Token (optional)',
  //   })
  //   refreshToken?: string;

  @Field(() => AuthenticatedUserResponseDto, {
    description: 'Authenticated user details',
    nullable: true,
  })
  user?: AuthenticatedUserResponseDto;

  @Field(() => Boolean, {
    description: 'True if MFA is enabled and required for full access',
    defaultValue: false,
  })
  mfaRequired: boolean; // Indicates if an MFA step is still pending post-login

  @Field(() => Boolean, {
    description:
      'True if employee has not logged in yet. Employee need to update password on first login',
    defaultValue: false,
  })
  forcePasswordReset?: boolean;

  @Field(() => Boolean, {
    description:
      'True if employee has not logged in yet. Employee need to verify the email on first login',
    defaultValue: false,
  })
  forceEmailVerification?: boolean;
}
