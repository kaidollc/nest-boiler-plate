import { IsArray, IsNotEmpty, IsOptional, IsString } from 'class-validator';
import { Field, InputType, Int } from '@nestjs/graphql';
import { UserCreatedByEnum } from 'src/core';

@InputType()
export class CreateUserRequestDto {
  @Field()
  @IsNotEmpty()
  @IsString()
  username: string;

  @Field(() => String, { nullable: true })
  @IsOptional()
  @IsString()
  password?: string;

  @Field({ nullable: true })
  @IsOptional()
  email?: string;

  @Field()
  @IsNotEmpty()
  @IsString()
  firstName: string;

  @Field({ nullable: true })
  @IsOptional()
  @IsString()
  lastName?: string;

  @Field({ nullable: true })
  @IsOptional()
  // @Length(10, 13, {
  //   message: 'Phone number must be between 10 and 13 characters',
  // })
  @IsString()
  phone?: string;

  @Field({ nullable: true })
  @IsOptional()
  @IsString()
  address?: string;

  @Field(() => [Int], { nullable: true })
  @IsArray()
  @IsOptional()
  roleIds?: number[];

  createdByType: UserCreatedByEnum;

  // TODO: workout recipient profile picture
  //   @Field({ nullable: true })
  //   @IsOptional()
  //   @IsString()
  //   profilePicture?: string;
}
