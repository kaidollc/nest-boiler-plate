import { Field, InputType } from '@nestjs/graphql';
import { IsNotEmpty, IsString } from 'class-validator';

@InputType()
export class LoginRequestDto {
  @Field(() => String, { description: 'Username of the user' })
  @IsNotEmpty({ message: 'Username cannot be empty.' })
  @IsString({ message: 'Username must be a string.' })
  username: string;

  @Field(() => String, { description: 'Password of the user' })
  @IsNotEmpty({ message: 'Password cannot be empty.' })
  @IsString({ message: 'Password must be a string.' })
  password: string;
}
