import { Inject, Injectable } from '@nestjs/common';
import { BaseRepository } from '../../../core/repository/base.repository';
import { User } from '../../../database/models';
import { USER } from 'src/database/constants';
import { CreateOptions, UpdateOptions } from 'sequelize';
// import { UserStatusEnum, UserTypeEnum } from 'src/core/enums';
import { UserRole } from 'src/database/models';

@Injectable()
export class UserRepository extends BaseRepository<User> {
  constructor(
    @Inject(USER)
    private readonly userModel: typeof User,
  ) {
    super(userModel);
  }

  async findByUsername(username: string, options?: any): Promise<User | null> {
    return this.findOne({
      where: { username },
      include: [{ model: UserRole, as: 'UserRoleMappings' }],
      ...options,
    });
  }

  async findByEmail(email: string): Promise<User | null> {
    return this.findOne({ where: { email } });
  }

  async createWithStatus(
    data: Partial<User>,
    options?: CreateOptions,
  ): Promise<User> {
    const userToCreate = {
      ...data,
    };
    return this.create(userToCreate, options);
  }

  async updateUser(
    updateUserRequest: Partial<User>,
    options: UpdateOptions,
  ): Promise<[number]> {
    return this.update(updateUserRequest, options);
  }

  async findById(id: number): Promise<User | null> {
    return this.findOne({ where: { id } });
  }

  async findByIdWithRelations(
    id: number,
    include?: any[],
  ): Promise<User | null> {
    return this.findOne({ where: { id }, include });
  }
}
