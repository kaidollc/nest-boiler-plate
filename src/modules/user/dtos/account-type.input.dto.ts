import { Field, InputType, Int } from '@nestjs/graphql';
import { IsInt, IsNotEmpty, IsString, Min } from 'class-validator';

@InputType()
export class AccountTypeInputDto {
  @Field()
  @IsString()
  @IsNotEmpty()
  title: string;

  @Field()
  @IsString()
  @IsNotEmpty()
  subtitle: string;

  @Field()
  @IsString()
  @IsNotEmpty()
  icon: string;

  @Field(() => Int)
  @IsInt()
  @Min(1)
  roleId: number;
}
