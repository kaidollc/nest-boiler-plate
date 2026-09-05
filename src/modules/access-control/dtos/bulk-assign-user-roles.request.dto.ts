import { Field, InputType, Int } from '@nestjs/graphql';
import { IsArray, IsInt } from 'class-validator';

// @InputType()
// export class CreateUserRoleRequestDto {
//   @IsInt()
//   @Field(() => Int)
//   userId: number;

//   @IsInt()
//   @Field(() => Int)
//   roleId: number;
// }

@InputType()
export class BulkAssignUserRolesRequestDto {
  @IsInt()
  @Field(() => Int)
  userId: number;

  @IsArray()
  @IsInt({ each: true })
  @Field(() => [Int])
  roleIds: number[]; // Multiple roles
}
