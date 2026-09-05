import { IsArray, IsInt, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';
import { Field, InputType, Int, ObjectType } from '@nestjs/graphql';

@InputType()
export class RoutePermissionRequestDto {
  @Field(() => Int)
  @IsInt()
  routeFrontendId: number;

  @Field(() => Int)
  @IsInt()
  permission: number; // Will be 0, 1, 2, 4, 8, or 16 for single checkbox
}

@InputType()
export class AssignPermissionsRequestDto {
  @Field(() => Int)
  @IsInt()
  roleId: number;

  @Field(() => [RoutePermissionRequestDto])
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => RoutePermissionRequestDto)
  permissions: RoutePermissionRequestDto[];
}

@InputType()
export class UpdatePermissionsRequestDto extends AssignPermissionsRequestDto {}

// This is needed for the response
@ObjectType()
export class RoutePermissionDetailDto {
  @Field(() => Int)
  routeFrontendId: number;

  @Field(() => String)
  routePath: string;

  @Field(() => String, { nullable: true })
  routeLabel?: string;

  @Field(() => Int)
  permission: number;

  @Field(() => [String])
  allowedActions: string[];
}

@ObjectType()
export class GetRolePermissionsResponseDto {
  @Field(() => Int)
  roleId: number;

  @Field(() => String)
  roleName: string;

  @Field(() => [RoutePermissionDetailDto])
  permissions: RoutePermissionDetailDto[];
}

@ObjectType()
export class AvailableRouteForRoleDto {
  @Field(() => Int)
  id: number;

  @Field(() => String)
  path: string;

  @Field(() => String, { nullable: true })
  label?: string;

  @Field(() => String, { nullable: true })
  module?: string;

  @Field(() => Int)
  currentPermission: number;

  @Field(() => [String])
  allowedActions: string[];
}

@ObjectType()
export class RouteFrontendItemDto {
  @Field(() => Int)
  id: number;

  @Field(() => String)
  path: string;

  @Field(() => String, { nullable: true })
  label?: string;

  @Field(() => String, { nullable: true })
  module?: string;

  @Field(() => Int, { nullable: true })
  action?: number;
}

@ObjectType()
export class PermissionsForUserRolesItemDto {
  @Field(() => Int)
  routeFrontendId: number;

  @Field(() => RouteFrontendItemDto, {
    nullable: true,
    description: 'Route frontend (resolved)',
  })
  routeFrontend?: RouteFrontendItemDto | null;

  @Field(() => Int)
  permission: number;

  @Field(() => [String])
  allowedActions: string[];
}
