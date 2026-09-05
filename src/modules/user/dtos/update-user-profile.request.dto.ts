import { InputType, Field, Int } from '@nestjs/graphql';
import { IsArray, IsOptional, MaxLength } from 'class-validator';

@InputType()
export class UpdateUserProfileRequestDto {
  @Field(() => Int, { nullable: true })
  userId: number;

  @MaxLength(100)
  @Field(() => String)
  firstName: string;

  @IsOptional()
  @MaxLength(100)
  @Field(() => String, { nullable: true })
  lastName?: string;

  @IsOptional()
  @MaxLength(13, { message: 'Phone must be exactly 13 characters' })
  @Field(() => String, { nullable: true })
  phone?: string;

  @IsOptional()
  @MaxLength(1000)
  @Field(() => String, { nullable: true })
  address?: string;

  @IsOptional()
  @Field(() => [Int], {
    nullable: true,
    description: 'Assigned location IDs for staff user',
  })
  assignedLocationIds?: number[];

  @Field(() => [Int], { nullable: true })
  @IsOptional()
  @IsArray()
  roleIds: number[];

  //   @Field(() => String, { nullable: true })
  profilePicture?: string;
}
