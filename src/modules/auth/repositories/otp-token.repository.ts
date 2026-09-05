import { Injectable, Inject } from '@nestjs/common';
import { BaseRepository } from '../../../core/repository/base.repository';
import { OtpToken } from '../../../database/models';
import { CreateOptions } from 'sequelize';
import { OTPTOKEN } from '../../../database/constants';
import { orderByClauses } from 'src/modules/gql/base/base.db-clauses.service';

@Injectable()
export class OtpTokenRepository extends BaseRepository<OtpToken> {
  constructor(
    @Inject(OTPTOKEN)
    readonly otpTokenModel: typeof OtpToken,
  ) {
    super(otpTokenModel);
  }

  async findByUser(userId: number): Promise<OtpToken | null> {
    return this.findOne({
      where: { userId },
      order: orderByClauses.orderBy('id', 'DESC'),
    });
  }

  async createOtpEntry(
    data: Partial<OtpToken>,
    options?: CreateOptions,
  ): Promise<OtpToken> {
    return this.create(data, options);
  }
}
