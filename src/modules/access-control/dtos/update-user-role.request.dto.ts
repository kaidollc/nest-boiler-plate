import { Field, InputType, Int } from '@nestjs/graphql';
import { IsArray, IsInt, IsOptional } from 'class-validator';

@InputType()
export class UpdateUserRolesRequestDto {
  @IsInt()
  @Field(() => Int)
  userId: number; // Single user

  @IsOptional()
  @IsArray()
  @IsInt({ each: true })
  @Field(() => [Int], { nullable: true })
  rolesToAdd?: number[]; // Multiple roles to add

  @IsOptional()
  @IsArray()
  @IsInt({ each: true })
  @Field(() => [Int], { nullable: true })
  rolesToRemove?: number[]; // Multiple roles to remove
}
