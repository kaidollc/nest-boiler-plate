import { Inject, Injectable } from '@nestjs/common';
import { BaseRepository } from 'src/core/repository/base.repository';
import { FcmToken } from 'src/database/models';
import { FCMTOKEN } from 'src/database/constants';
import { Op, Sequelize } from 'sequelize';
import { DeleteFcmTokenRequestDto, FcmTokenDto } from '../dtos';

@Injectable()
export class FcmTokenRepository extends BaseRepository<FcmToken> {
  constructor(
    @Inject(FCMTOKEN)
    private readonly fcmTokenModel: typeof FcmToken,
  ) {
    super(fcmTokenModel);
  }

  async findAllValidTokens(userIds: string[]): Promise<FcmToken[]> {
    return this.findAll({
      where: {
        userId: userIds,
        platformType: ['android', 'ios'],
        createdAt: {
          [Op.lte]: Sequelize.literal(`NOW() - INTERVAL '12 HOUR'`),
        },
      },
    });
  }

  async upsertAndFetch(data: FcmTokenDto): Promise<FcmToken | null> {
    const existing = await this.findOne({
      where: {
        userId: data.userId,
        deviceId: data.deviceId,
        platformType: data.platformType,
      },
    });

    if (existing) {
      console.log('existing');
      const fieldsToUpdate: Partial<FcmToken> = {};
      fieldsToUpdate.fcmToken = data.fcmToken;
      if (
        existing.voipToken !== undefined &&
        existing.voipToken !== data.voipToken
      ) {
        fieldsToUpdate.voipToken = data.voipToken;
      }
      existing.changed('updatedAt', true);
      existing.set(fieldsToUpdate);
      await existing.save();
      return existing;
    }

    const created = await this.create(data); // Runs hooks
    return created;
  }

  async updateAndFetch(data: FcmTokenDto): Promise<FcmToken | null> {
    const fcmToken = await this.findOne({
      where: {
        userId: data.userId,
        deviceId: data.deviceId,
        platformType: data.platformType,
      },
    });

    if (!fcmToken) {
      return null;
    }

    Object.assign(fcmToken, data);
    await fcmToken.save();

    return fcmToken;
  }

  async findOneValid(where: FcmTokenDto): Promise<FcmToken | null> {
    return this.findOne({
      where: { ...where },
    });
  }

  async forceDelete(where: DeleteFcmTokenRequestDto): Promise<number> {
    const fcmTokens = await this.findAll({
      where: { ...where },
    });
    if (fcmTokens?.length)
      return this.toggleParanoid({
        where: { id: { [Op.in]: fcmTokens.map((m) => <number>m.id) } },
        //   force: true,
        logging: true,
      });
    return 0;
  }
}
