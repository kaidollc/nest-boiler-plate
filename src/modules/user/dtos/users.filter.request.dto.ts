import { InputType, Field, Int } from '@nestjs/graphql';
import { IsOptional } from 'class-validator';
import { UserCreatedByEnum, UserStatusEnum } from 'src/core';
import { BasePaginationRequest } from 'src/modules/gql/base/dto';

@InputType()
export class UsersFilterRequestDto extends BasePaginationRequest {
  @Field(() => UserStatusEnum, { nullable: true })
  @IsOptional()
  status?: UserStatusEnum;

  @Field({ nullable: true })
  @IsOptional()
  name?: string;

  @Field({ nullable: true })
  @IsOptional()
  email?: string;
  
  @Field({ nullable: true })
  @IsOptional()
  username?: string;

  @Field({ nullable: true })
  @IsOptional()
  phone?: string;

  @Field(() => UserCreatedByEnum, { nullable: true })
  @IsOptional()
  createdByType?: UserCreatedByEnum;
}

@InputType()
export class StaffUsersFilterRequestDto extends UsersFilterRequestDto {
  @Field(() => [Int], { nullable: 'itemsAndList' })
  @IsOptional()
  roleIds?: number[];
}
