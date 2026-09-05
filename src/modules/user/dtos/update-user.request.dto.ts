import { InputType, Field, PartialType, Int } from '@nestjs/graphql';
import { CreateUserRequestDto } from './create-user.request.dto';
import {
  IsDate,
  IsEnum,
  IsInt,
  IsObject,
  IsOptional,
  IsString,
  MaxLength,
} from 'class-validator';
import { Type } from 'class-transformer';
import { MfaMethodsAttributes } from './mfa-method.request.dto';
import { UserCreatedByEnum, UserStatusEnum } from 'src/core/enums';

@InputType()
export class UpdateUserRequestDto extends PartialType(CreateUserRequestDto) {
  @IsOptional()
  @IsInt()
  @Field(() => Int, { nullable: true })
  failed_attempts?: number;

  @IsOptional()
  @IsInt()
  @Field(() => Int, { nullable: true })
  last_failed_attempt?: number;

  @IsOptional()
  @IsDate()
  @Field(() => Date, { nullable: true })
  account_locked_until?: Date;

  @IsOptional()
  @IsInt()
  @Field(() => Int, { nullable: true })
  mfa_enabled?: number;

  @IsObject()
  @Type(() => MfaMethodsAttributes)
  @Field({ nullable: true })
  mfa_methods?: MfaMethodsAttributes;

  @IsOptional()
  @IsString()
  @Field(() => String, { nullable: true })
  mfa_secret?: string;

  @IsOptional()
  @IsString()
  @MaxLength(10)
  @Field(() => Int, { nullable: true })
  mfa_verification_code?: string;

  @IsOptional()
  @IsDate()
  @Field(() => Date, { nullable: true })
  mfa_code_expiry?: Date;

  @IsOptional()
  @IsInt()
  @Field(() => Int, { nullable: true })
  mfa_verified?: number;

  @IsOptional()
  @IsEnum(UserStatusEnum)
  @Field(() => Int, { nullable: true })
  status?: UserStatusEnum;

  @IsOptional()
  @IsEnum(UserCreatedByEnum)
  @Field(() => Int, { nullable: true })
  createdBy_type?: UserCreatedByEnum;
}
