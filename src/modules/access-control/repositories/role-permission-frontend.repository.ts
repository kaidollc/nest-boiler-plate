import { Inject, Injectable } from '@nestjs/common';
import {
  ROLEPERMISSIONFRONTEND,
  ROUTEFRONTEND,
} from '../../../database/constants';
import {
  Role,
  RolePermissionFrontend,
  RouteFrontend,
} from '../../../database/models';
import { Op, Transaction } from 'sequelize';
import { BaseRepository } from '../../../core/repository/base.repository';

@Injectable()
export class RolePermissionFrontendRepository extends BaseRepository<RolePermissionFrontend> {
  constructor(
    @Inject(ROLEPERMISSIONFRONTEND)
    private readonly rolePermissionModel: typeof RolePermissionFrontend,
    @Inject(ROUTEFRONTEND)
    private readonly routeFrontendModel: typeof RouteFrontend,
  ) {
    super(rolePermissionModel);
  }

  // Create or update multiple permissions
  async bulkUpsertPermissions(
    roleId: number,
    permissions: { routeFrontendId: number; permission: number }[],
  ) {
    if (permissions.length === 0) return [];

    // const transaction = await this.rolePermissionModel.sequelize?.transaction();
    const routeFrontendIdsInPayload = permissions.map((p) => p.routeFrontendId);

    return await this.rolePermissionModel.sequelize!.transaction(
      async (transaction: Transaction) => {
        // Delete only permissions that are NOT in the new payload (removed routes)
        if (routeFrontendIdsInPayload.length > 0) {
          await this.delete({
            where: {
              roleId: roleId,
              routeFrontendId: {
                [Op.notIn]: routeFrontendIdsInPayload,
              },
            },
            transaction,
            force: true,
          });
        }

        // bulkUpsert creates new or updates existing for payload routes
        const permissionRecords = permissions.map((permission) => ({
          roleId,
          routeFrontendId: permission.routeFrontendId,
          permission: permission.permission,
        }));

        return await this.bulkUpsert(permissionRecords, {
          logging: console.log,
          transaction,
          updateOnDuplicate: [
            'permission',
            'updatedAt',
            'updatedBy',
          ] as (keyof RolePermissionFrontend)[],
        });
      },
    );
  }

  // Get permissions for multiple roles
  async findByRoleIds(roleIds: number[]) {
    return this.findAll({
      where: {
        roleId: {
          [Op.in]: roleIds,
        },
      },
      include: [
        {
          model: RouteFrontend,
          attributes: ['id', 'path', 'label', 'module'],
        },
        {
          model: Role,
          attributes: ['id', 'name'],
        },
      ],
    });
  }

  // Check if role has permission for a specific route
  async hasPermission(
    roleId: number,
    routeFrontendId: number,
    requiredPermission: number,
  ): Promise<boolean> {
    const permission = await this.findOne({
      where: {
        roleId,
        routeFrontendId,
      },
    });

    if (!permission) return false;

    // Bitwise check
    return (permission.permission & requiredPermission) === requiredPermission;
  }

  // Get all routes with their permissions for a role
  async getRolePermissionsWithDetails(roleId: number) {
    const routePermissions = await this.findByRoleIds([roleId]);

    // Get all routes
    const allRoutes = await this.routeFrontendModel.findAll({
      attributes: ['id', 'path', 'label', 'module', 'action'],
    });

    return allRoutes.map((route) => {
      const permission = routePermissions.find(
        (p) => p.routeFrontendId === route.id,
      );
      return {
        routeFrontendId: route.id,
        routePath: route.path,
        routeLabel: route.label,
        routeModule: route.module,
        permission: permission?.permission || 0,
        hasPermission: permission?.permission || 0,
      };
    });
  }

  // Delete all permissions for a role
  async deleteByRoleId(roleId: number) {
    return this.softDelete({
      where: { roleId },
    });
  }

  // Delete specific permission
  async deletePermission(roleId: number, routeFrontendId: number) {
    return this.softDelete({
      where: {
        roleId,
        routeFrontendId,
      },
    });
  }
}
