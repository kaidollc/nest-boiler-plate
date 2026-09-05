import { Injectable } from '@nestjs/common';
import { RolePermissionBackendRepository } from '../repositories/role-permission-backend.repository';
import { RolePermissionBackend } from '../../../database/models';
import { RouteBackendRepository } from '../repositories/route-backend.repository'; // optionally split this repo

@Injectable()
export class RolePermissionBackendService {
  constructor(
    private readonly rolePermissionBackendRepo: RolePermissionBackendRepository,
    private readonly routeBackendRepo: RouteBackendRepository,
  ) {}

  async findPermissionByRouteAndRoles(
    roleIds: number[],
    routeBackendId: number,
  ): Promise<RolePermissionBackend | null> {
    const rolePermissionBackend =
      await this.rolePermissionBackendRepo.findPermissionByRouteAndRoles(
        roleIds,
        routeBackendId,
      );
    return rolePermissionBackend;
  }

  async hasAccess(roleIds: number[], routeBackendId: number): Promise<boolean> {
    const rolePermissionBackend = await this.findPermissionByRouteAndRoles(
      roleIds,
      routeBackendId,
    );
    if (!rolePermissionBackend) {
      return false;
    }
    return true;
  }

  async findRouteBackendByPath(apiPath: string, roleIds: number[]) {
    return this.routeBackendRepo.findRouteBackend(apiPath, roleIds);
  }
}
