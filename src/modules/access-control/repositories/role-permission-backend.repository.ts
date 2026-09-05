import { Inject, Injectable } from '@nestjs/common';
import { BaseRepository } from '../../../core/repository/base.repository';
import { ROLEPERMISSIONBACKEND } from '../../../database/constants';
import { RolePermissionBackend } from '../../../database/models';
import { Op } from 'sequelize';

@Injectable()
export class RolePermissionBackendRepository extends BaseRepository<RolePermissionBackend> {
  constructor(
    @Inject(ROLEPERMISSIONBACKEND)
    private readonly rolePermissionModel: typeof RolePermissionBackend,
  ) {
    super(rolePermissionModel);
  }

  async findPermissionByRouteAndRoles(
    roleIds: number[],
    routeBackendId: number,
  ): Promise<RolePermissionBackend | null> {
    return this.findOne({
      where: {
        roleId: {
          [Op.in]: roleIds,
        },
        routeBackendId,
      },
    });
  }
}
