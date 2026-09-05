import { InputType, Field } from '@nestjs/graphql';
import { IsNotEmpty, IsString } from 'class-validator';

@InputType()
export class VerifyOtpRequestDto {
  @Field()
  @IsString()
  @IsNotEmpty()
  code: string;

  @Field()
  @IsString()
  @IsNotEmpty()
  username: string;

  //TODO: make a pattern for masked data which will be return back with otp i.e. ad***@gmail.com. Match this pattern exactly.
  // @Field()
  // @IsString()
  // @IsNotEmpty()
  // emailOrPhone: string;

  // @Field(() => OtpTypeEnum)
  // @IsEnum(OtpTypeEnum)
  // type: OtpTypeEnum;
}
