import { InputType, Field } from '@nestjs/graphql';
import { IsNotEmpty, IsString } from 'class-validator';

@InputType()
export class ForgotPasswordByUsernameRequestDto {
  @Field({ description: 'User name to validate for forgot password' })
  @IsString()
  @IsNotEmpty()
  username: string;
}
