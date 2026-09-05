import { Inject, Injectable } from '@nestjs/common';
import { BaseRepository } from '../../../core/repository/base.repository';
import { Role } from '../../../database/models';
import { ROLE } from 'src/database/constants';
import { Transaction } from 'sequelize';

@Injectable()
export class RoleRepository extends BaseRepository<Role> {
  constructor(
    @Inject(ROLE)
    private readonly RoleModel: typeof Role,
  ) {
    super(RoleModel);
  }

  async findById(roleId: number, transaction?: Transaction) {
    return this.findOne({ where: { id: roleId }, transaction });
  }
}
