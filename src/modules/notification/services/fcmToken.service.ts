import { Injectable } from '@nestjs/common';
import { FcmTokenRepository } from '../repositories';
import { DeleteFcmTokenRequestDto, FcmTokenDto } from '../dtos';

@Injectable()
export class FcmTokenService {
  constructor(private readonly fcmTokenRepository: FcmTokenRepository) {}

  async createFcmToken(fcmToken: FcmTokenDto): Promise<FcmTokenDto> {
    return this.fcmTokenRepository.create(fcmToken);
  }

  async getFcmTokens(userIds: string[]): Promise<FcmTokenDto[]> {
    return this.fcmTokenRepository.findAllValidTokens(userIds);
  }

  async upsertFcmToken(fcmToken: FcmTokenDto): Promise<FcmTokenDto | null> {
    return this.fcmTokenRepository.upsertAndFetch(fcmToken);
  }

  async updateFcmToken(fcmToken: FcmTokenDto): Promise<FcmTokenDto | null> {
    return this.fcmTokenRepository.updateAndFetch(fcmToken);
  }

  async findOneFcmToken(where: FcmTokenDto): Promise<FcmTokenDto | null> {
    return this.fcmTokenRepository.findOneValid(where);
  }

  async deleteFcmToken(where: DeleteFcmTokenRequestDto): Promise<number> {
    return this.fcmTokenRepository.forceDelete(where);
  }
}
