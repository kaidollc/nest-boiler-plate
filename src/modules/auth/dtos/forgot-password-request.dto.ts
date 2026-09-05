import { InputType, Field } from '@nestjs/graphql';
import { IsEmail, IsNotEmpty } from 'class-validator';

@InputType()
export class ForgotPasswordRequestDto {
  @Field({ description: 'Email address to send OTP for forgot password' })
  @IsEmail()
  @IsNotEmpty()
  email: string;
}
