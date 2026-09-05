import {
  Resolver,
  Mutation,
  Args,
  Query,
  ResolveField,
  Parent,
  Int,
} from '@nestjs/graphql';
import { UseGuards } from '@nestjs/common';
import { SetMetadata } from '@nestjs/common';
import { RolesGuard } from '../guards/roles.guard';
import { RolePermissionFrontendService } from '../services/role-permission-frontend.service';
import {
  AssignPermissionsRequestDto,
  UpdatePermissionsRequestDto,
  GetRolePermissionsResponseDto,
  AvailableRouteForRoleDto,
  PermissionsForUserRolesItemDto,
  RouteFrontendItemDto,
} from '../dtos';
import { JwtAuthGuard } from 'src/modules/auth/guards';
import { PermissionEnum } from 'src/core/enums';
import { RouteFrontendService } from '../services/route-frontend.service';
import { CurrentUser, ITokenWithHelpers } from 'src/core';

@Resolver('RolePermission')
export class RolePermissionFrontendResolver {
  constructor(
    private readonly rolePermissionFrontendService: RolePermissionFrontendService,
  ) {}

  @SetMetadata('routeMetadata', 'assignRolePermissions')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Mutation(() => Boolean, {
    description: 'Assign given permissions to a role',
  })
  async assignRolePermissions(
    @Args('assignRolePermissionRequest')
    assignRolePermissionRequest: AssignPermissionsRequestDto,
  ): Promise<boolean> {
    await this.rolePermissionFrontendService.assignPermissions(
      assignRolePermissionRequest,
    );
    return true;
  }

  @SetMetadata('routeMetadata', 'updateRolePermissions')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Mutation(() => Boolean, {
    description: 'Update given permissions for a role',
  })
  async updateRolePermissions(
    @Args('updateRolePermissionRequest')
    updateRolePermissionRequest: UpdatePermissionsRequestDto,
  ): Promise<boolean> {
    await this.rolePermissionFrontendService.updatePermissions(
      updateRolePermissionRequest,
    );
    return true;
  }

  @SetMetadata('routeMetadata', 'getRolePermissions')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Query(() => GetRolePermissionsResponseDto, {
    description: 'Get all permissions for a role',
  })
  async getRolePermissions(
    @Args('roleId') roleId: number,
  ): Promise<GetRolePermissionsResponseDto> {
    return this.rolePermissionFrontendService.getRolePermissions(roleId);
  }

  @SetMetadata('routeMetadata', 'getAvailableRoutesForRole')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Query(() => [AvailableRouteForRoleDto], {
    description: 'Get all available routes for a role',
  })
  async getAvailableRoutesForRole(
    @Args('roleId') roleId: number,
  ): Promise<AvailableRouteForRoleDto[]> {
    return this.rolePermissionFrontendService.getAvailableRoutesForRole(roleId);
  }

  @SetMetadata('routeMetadata', 'removeRolePermissions')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Mutation(() => Boolean, {
    description: 'Remove all permissions from a role',
  })
  async removeRolePermissions(
    @Args('roleId', { type: () => Int }) roleId: number,
  ): Promise<boolean> {
    await this.rolePermissionFrontendService.removeAllPermissions(roleId);
    return true;
  }

  @SetMetadata('routeMetadata', 'removeRolePermission')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Mutation(() => Boolean, {
    description: 'Remove a specific permission from a role',
  })
  async removeRolePermission(
    @Args('roleId', { type: () => Int }) roleId: number,
    @Args('routeFrontendId') routeFrontendId: number,
  ): Promise<boolean> {
    await this.rolePermissionFrontendService.removePermission(
      roleId,
      routeFrontendId,
    );
    return true;
  }

  @SetMetadata('routeMetadata', 'checkRolePermission')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Query(() => Boolean, {
    description: 'Check if a role has a specific permission for a route',
  })
  async checkRolePermission(
    @Args('roleId', { type: () => Int }) roleId: number,
    @Args('routeFrontendId', { type: () => Int }) routeFrontendId: number,
    @Args('requiredPermission', { type: () => PermissionEnum })
    requiredPermission: PermissionEnum,
  ): Promise<boolean> {
    return this.rolePermissionFrontendService.checkPermission(
      roleId,
      routeFrontendId,
      requiredPermission,
    );
  }

  // @SetMetadata('routeMetadata', 'getPermissionsForUserRoles')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Query(() => [PermissionsForUserRolesItemDto], {
    description:
      'Get combined permissions for multiple roles (e.g. user roles)',
  })
  async getPermissionsForUserRoles(
    @CurrentUser() user: ITokenWithHelpers,
    // @Args('roleIds', { type: () => [Int] }) roleIds: number[],
  ): Promise<PermissionsForUserRolesItemDto[]> {
    return this.rolePermissionFrontendService.getPermissionsForRoles(
      user.roleIds,
    );
  }
}

@Resolver(() => PermissionsForUserRolesItemDto)
export class PermissionsForUserRolesItemResolver {
  constructor(private readonly routeFrontendService: RouteFrontendService) {}

  @ResolveField('routeFrontend', () => RouteFrontendItemDto, {
    nullable: true,
  })
  async routeFrontend(
    @Parent() parent: PermissionsForUserRolesItemDto,
  ): Promise<RouteFrontendItemDto | null> {
    const route = await this.routeFrontendService.findById(
      parent.routeFrontendId,
    );
    if (!route) return null;
    return {
      id: route.id,
      path: route.path,
      label: route.label,
      module: route.module,
      action: route.action,
    };
  }
}
