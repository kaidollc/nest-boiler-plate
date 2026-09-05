import { Inject, Injectable } from '@nestjs/common';
import { RolePermissionBackend, RouteBackend } from '../../../database/models';
import { ROUTEBACKEND } from 'src/database/constants';
import { Op, Sequelize } from 'sequelize';
import { BaseRepository } from 'src/core/repository/base.repository';
import sequelize from 'sequelize';

@Injectable()
export class RouteBackendRepository extends BaseRepository<RouteBackend> {
  constructor(
    @Inject(ROUTEBACKEND)
    public readonly routeBackendModel: typeof RouteBackend,
  ) {
    super(routeBackendModel);
  }

  async findRouteBackend(
    apiPath: string,
    roleIds: number[],
  ): Promise<RouteBackend | null> {
    return this.findOne({
      where: {
        [Op.and]: [
          Sequelize.where(
            Sequelize.fn('LOWER', sequelize.col('path')),
            Op.eq,
            apiPath.toLowerCase(),
          ),
        ],
      },
      include: [
        {
          model: RolePermissionBackend,
          where: { roleId: { [Op.in]: roleIds } },
        },
      ],
    });
  }

  async findByIds(ids: number[]): Promise<RouteBackend[]> {
    return this.routeBackendModel.findAll({
      where: {
        id: {
          [Op.in]: ids,
        },
      },
    });
  }
}
