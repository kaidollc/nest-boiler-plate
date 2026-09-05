import { Inject, Injectable } from '@nestjs/common';
import { BaseRepository } from '../../../core/repository/base.repository';
import { UserRole } from '../../../database/models';
import { USERROLE } from 'src/database/constants';

@Injectable()
export class UserRoleRepository extends BaseRepository<UserRole> {
  constructor(
    @Inject(USERROLE)
    private readonly userRoleModel: typeof UserRole,
  ) {
    super(userRoleModel);
  }
}
