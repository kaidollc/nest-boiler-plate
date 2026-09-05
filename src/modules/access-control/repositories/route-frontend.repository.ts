import { Inject, Injectable } from '@nestjs/common';
import { ROUTEFRONTEND } from '../../../database/constants';
import {
  RolePermissionFrontend,
  RouteFrontend,
} from '../../../database/models';
import { Op, Sequelize } from 'sequelize';
import { BaseRepository } from '../../../core/repository/base.repository';
import sequelize from 'sequelize';

@Injectable()
export class RouteFrontendRepository extends BaseRepository<RouteFrontend> {
  constructor(
    @Inject(ROUTEFRONTEND)
    readonly routeFrontendModel: typeof RouteFrontend,
  ) {
    super(routeFrontendModel);
  }

  async findRouteFrontend(
    apiPath: string,
    roleIds: number[],
    includePermissions = true,
  ): Promise<RouteFrontend | null> {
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
      ...(includePermissions && {
        include: [
          {
            model: RolePermissionFrontend,
            where: { roleId: { [Op.in]: roleIds } },
          },
        ],
      }),
    });
  }

  async findByIds(ids: number[]): Promise<RouteFrontend[]> {
    if (ids.length === 0) return [];
    return this.findAll({
      where: {
        id: {
          [Op.in]: ids,
        },
      },
    });
  }
}
