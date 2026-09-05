import { Inject, Injectable } from '@nestjs/common';
import { BaseRepository } from '../../../core/repository/base.repository';
import { User } from '../../../database/models';
import { USER } from 'src/database/constants';
import { CreateOptions, Includeable, WhereOptions } from 'sequelize';
import { UserRole } from 'src/database/models';

@Injectable()
export class RecipientRepository extends BaseRepository<User> {
  constructor(
    @Inject(USER)
    private readonly userModel: typeof User,
  ) {
    super(userModel);
  }

  async createRecipient(data: User, options?: CreateOptions): Promise<User> {
    const user = await this.create(data, options);
    return user;
  }

  async findRecipientByUsername(username: string): Promise<User | null> {
    return this.findOne({
      where: { username },
      include: [{ model: UserRole, as: 'UserRoleMappings' }],
    });
  }

  async findRecipient(
    where: WhereOptions<User>,
    include?: Includeable[],
  ): Promise<User | null> {
    return this.findOne({
      where,
      include,
    });
  }

  async findRecipientById(id: number): Promise<User | null> {
    return this.findOne({
      where: { id },
      include: [{ model: UserRole, as: 'UserRoleMappings' }],
    });
  }
}
