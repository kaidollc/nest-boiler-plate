import { Inject, Injectable } from '@nestjs/common';
import { BaseRepository } from '../../../core/repository/base.repository';
import { UserProfile } from '../../../database/models';
import { USERPROFILE } from 'src/database/constants';

@Injectable()
export class UserProfileRepository extends BaseRepository<UserProfile> {
  constructor(
    @Inject(USERPROFILE)
    public readonly userProfileModel: typeof UserProfile,
  ) {
    super(userProfileModel);
  }

  async findById(userId: number): Promise<UserProfile | null> {
    return this.findOne({ where: { userId } });
  }
}
