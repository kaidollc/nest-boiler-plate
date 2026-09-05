import { Field, Int, ObjectType } from '@nestjs/graphql';
import { UserCreatedByEnum, UserStatusEnum } from '../../../core/enums';
import { UserProfile, UserRole } from 'src/database/models';
// import { MfaMethodsAttributes } from '../../../modules/user/dtos';

@ObjectType()
export class AuthenticatedUserResponseDto {
  @Field(() => Int, { nullable: true })
  id?: number;

  @Field({ nullable: true })
  email?: string;

  @Field({ nullable: true })
  username?: string;

  @Field(() => [Int])
  roleIds: number[];

  @Field(() => Int, { nullable: true })
  failedAttempts?: number;

  @Field(() => Date, { nullable: true })
  lastFailedAttempt?: Date;

  @Field(() => Date, { nullable: true })
  accountLockedUntil?: Date;

  @Field(() => Boolean, { nullable: true })
  mfaEnabled?: boolean;

  //   @Field(() => MfaMethodsAttributes, { nullable: true })
  //   mfaMethods?: object;

  @Field(() => UserStatusEnum)
  status: UserStatusEnum;

  @Field(() => UserCreatedByEnum)
  createdByType?: UserCreatedByEnum;

  @Field(() => UserProfile, { nullable: false })
  Profile: UserProfile;

  @Field(() => [UserRole], { nullable: false })
  UserRoleMappings?: UserRole[];

  @Field()
  createdAt?: Date;

  @Field(() => [Int], {
    nullable: true,
    description: 'Assigned location IDs (staff listing)',
  })
  assignedLocationIds?: number[];

  @Field({
    nullable: true,
    description: 'Comma-separated assigned location names (staff listing)',
  })
  assignedLocationNames?: string;

  @Field(() => String, { nullable: true })
  Roles?: string;
}

@ObjectType()
export class UserForAdminResponseDto extends AuthenticatedUserResponseDto {
  @Field()
  userName: string;
  @Field(() => [Int], {
    nullable: true,
    description: 'Assigned location IDs from entity_config',
  })
  declare assignedLocationIds?: number[];
}
