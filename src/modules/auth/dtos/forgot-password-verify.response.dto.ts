import { ObjectType, Field } from '@nestjs/graphql';

@ObjectType()
export class ForgotPasswordVerifyResponseDto {
  @Field({ description: 'JWT for resetting password, valid for 2 days' })
  accessToken: string;
}
