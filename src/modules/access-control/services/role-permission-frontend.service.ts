import { Injectable, BadRequestException } from '@nestjs/common';
import { RolePermissionFrontendRepository } from '../repositories/role-permission-frontend.repository';
import { RouteFrontendRepository } from '../repositories/route-frontend.repository';
import {
  AssignPermissionsRequestDto,
  UpdatePermissionsRequestDto,
  GetRolePermissionsResponseDto,
  AvailableRouteForRoleDto,
  PermissionsForUserRolesItemDto,
  RoutePermissionRequestDto,
} from '../dtos';
import { RoleService } from './role.service';
import { PermissionEnum } from '../../../core/enums/permission.enum';
import {
  RolePermissionFrontend,
  RouteFrontend,
} from '../../../database/models';
import { ApiConstant } from 'src/core/constants/api.constant';

@Injectable()
export class RolePermissionFrontendService {
  constructor(
    private readonly rolePermissionRepo: RolePermissionFrontendRepository,
    private readonly roleService: RoleService,
    private readonly routeFrontendRepo: RouteFrontendRepository,
  ) {}

  // Validate and assign permissions to a role
  async assignPermissions(
    assignRolePermissionRequest: AssignPermissionsRequestDto,
  ) {
    // Define system default roles that should not allow edits or deletes
    if (
      ApiConstant.commonSettings.defaultRolesNotEditable.includes(
        assignRolePermissionRequest.roleId,
      )
    ) {
      // Prevent edits to default roles
      throw new Error('Modifying permissions for this role is not allowed.');
    }
    // Validate role exists
    const role = await this.roleService.findRoleById(
      assignRolePermissionRequest.roleId,
    );
    if (!role) {
      throw new Error(`Role not found`);
    }

    // Validate all route IDs exist
    const routeIds: number[] = assignRolePermissionRequest.permissions.map(
      (p: RoutePermissionRequestDto) => p.routeFrontendId,
    );
    const existingRoutes = await this.routeFrontendRepo.findByIds(routeIds);

    if (existingRoutes.length !== routeIds.length) {
      const existingIds = existingRoutes.map((r) => r.id);
      const missingIds = routeIds.filter((id) => !existingIds.includes(id));
      throw new Error(`Routes not found: ${missingIds.join(', ')}`);
    }

    // Validate permission values (should be valid bitwise combinations)
    for (const permission of assignRolePermissionRequest.permissions) {
      if (
        permission.permission < 0 ||
        permission.permission >
          (PermissionEnum.READ |
            PermissionEnum.CREATE |
            PermissionEnum.UPDATE |
            PermissionEnum.DELETE |
            PermissionEnum.ADMIN)
      ) {
        throw new BadRequestException(
          `Invalid permission value: ${permission.permission}`,
        );
      }
    }

    // Assign permissions
    return this.rolePermissionRepo.bulkUpsertPermissions(
      assignRolePermissionRequest.roleId,
      assignRolePermissionRequest.permissions,
    );
  }

  // Update permissions (same as assign, but validates differently if needed)
  async updatePermissions(
    updateRolePermissionRequest: UpdatePermissionsRequestDto,
  ) {
    if (
      ApiConstant.commonSettings.defaultRolesNotEditable.includes(
        updateRolePermissionRequest.roleId,
      )
    ) {
      throw new Error('Modifying permissions for this role is not allowed.');
    }
    // Check if role already has permissions
    const existingPermissions: RolePermissionFrontend[] =
      await this.rolePermissionRepo.findByRoleIds([
        updateRolePermissionRequest.roleId,
      ]);

    if (existingPermissions.length > 0) {
      // Log that permissions are being replaced
      console.log(
        `Replacing ${existingPermissions.length} existing permissions for role ${updateRolePermissionRequest.roleId}`,
      );
    }

    return this.assignPermissions(updateRolePermissionRequest);
  }

  // Get all permissions for a role with details
  async getRolePermissions(
    roleId: number,
  ): Promise<GetRolePermissionsResponseDto> {
    // Validate role exists
    const role = await this.roleService.findRoleById(roleId);
    if (!role) {
      throw new Error(`Role with ID ${roleId} not found`);
    }

    const permissions =
      await this.rolePermissionRepo.getRolePermissionsWithDetails(roleId);

    // Convert bitwise permissions to human readable actions
    const permissionsWithDetails = permissions.map((perm) => ({
      ...perm,
      allowedActions: this.getPermissionActions(perm.permission),
    }));

    return {
      roleId: role.id,
      roleName: role.name,
      permissions: permissionsWithDetails,
    };
  }

  // Check if a role has specific permission for a route
  async checkPermission(
    roleId: number,
    routeFrontendId: number,
    requiredPermission: PermissionEnum,
  ): Promise<boolean> {
    return this.rolePermissionRepo.hasPermission(
      roleId,
      routeFrontendId,
      requiredPermission,
    );
  }

  // Get permissions for multiple roles (for user with multiple roles)
  async getPermissionsForRoles(
    roleIds: number[],
  ): Promise<PermissionsForUserRolesItemDto[]> {
    const rolePermissions =
      await this.rolePermissionRepo.findByRoleIds(roleIds);

    // Group by route and combine permissions (bitwise OR)
    const routePermissions = new Map<number, number>();

    rolePermissions.forEach((perm) => {
      const current = routePermissions.get(perm.routeFrontendId) || 0;
      routePermissions.set(perm.routeFrontendId, current | perm.permission);
    });

    return Array.from(routePermissions.entries()).map(
      ([routeId, permission]) => ({
        routeFrontendId: routeId,
        permission,
        allowedActions: this.getPermissionActions(permission),
      }),
    );
  }

  // Remove all permissions from a role
  async removeAllPermissions(roleId: number) {
    if (ApiConstant.commonSettings.defaultRolesNotEditable.includes(roleId)) {
      throw new Error('Modifying permissions for this role is not allowed.');
    }
    // Validate role exists
    const role = await this.roleService.findRoleById(roleId);
    if (!role) {
      throw new Error(`Role not found`);
    }

    return this.rolePermissionRepo.deleteByRoleId(roleId);
  }

  // Remove specific permission from a role
  async removePermission(roleId: number, routeFrontendId: number) {
    if (ApiConstant.commonSettings.defaultRolesNotEditable.includes(roleId)) {
      throw new Error('Modifying permissions for this role is not allowed.');
    }
    return this.rolePermissionRepo.deletePermission(roleId, routeFrontendId);
  }

  // Helper: Convert bitwise permission to human readable actions
  private getPermissionActions(permissionValue: number): string[] {
    const actions: string[] = [];

    if (permissionValue & PermissionEnum.READ) actions.push('READ');
    if (permissionValue & PermissionEnum.CREATE) actions.push('CREATE');
    if (permissionValue & PermissionEnum.UPDATE) actions.push('UPDATE');
    if (permissionValue & PermissionEnum.DELETE) actions.push('DELETE');
    if (permissionValue & PermissionEnum.ADMIN) actions.push('ADMIN');

    return actions;
  }

  // Helper: Get all available routes with current permissions for a role
  async getAvailableRoutesForRole(
    roleId: number,
  ): Promise<AvailableRouteForRoleDto[]> {
    const [allRoutes, currentPermissions]: [
      RouteFrontend[],
      RolePermissionFrontend[],
    ] = await Promise.all([
      this.routeFrontendRepo.findAll(),
      this.rolePermissionRepo.findByRoleIds([roleId]),
    ]);

    const permissionMap = new Map<number, number>(
      currentPermissions.map((p) => [p.routeFrontendId, p.permission]),
    );

    return allRoutes.map((route: RouteFrontend) => ({
      id: route.id,
      path: route.path,
      label: route.label,
      module: route.module,
      currentPermission: permissionMap.get(route.id) || 0,
      allowedActions: this.getPermissionActions(
        permissionMap.get(route.id) || 0,
      ),
    }));
  }

  async findRouteFrontendByPath(
    apiPath: string,
    roleIds: number[],
    includePermissions = true,
  ): Promise<RouteFrontend | null> {
    // @typescript-eslint/no-unsafe-return, @typescript-eslint/no-unsafe-call
    return await this.routeFrontendRepo.findRouteFrontend(
      apiPath,
      roleIds,
      includePermissions,
    );
  }
}
