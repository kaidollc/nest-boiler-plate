import { forwardRef, Inject, Injectable } from '@nestjs/common';
import { UserProfileRepository } from '../repositories/user-profile.repository';
import { UserProfile } from '../../../database/models';
import { UpdateUserProfileRequestDto } from '../dtos';
import { FtpService } from 'src/modules/common/services';

import { UserRoleService } from '../../access-control/services/user-role.service';
import { Transaction } from 'sequelize';

@Injectable()
export class UserProfileService {
  constructor(
    private readonly userProfileRepository: UserProfileRepository,
    private readonly ftpService: FtpService,
    @Inject(forwardRef(() => UserRoleService))
    private readonly userRoleService: UserRoleService,
  ) {}

  async findById(userId: number): Promise<UserProfile | null> {
    const userProfile = await this.userProfileRepository.findById(userId);
    return userProfile;
  }

  async updateUserProfile(
    profileRequest: UpdateUserProfileRequestDto,
    profilePicture?: { buffer: Buffer; originalname: string; mimetype: string },
  ): Promise<UserProfile> {
    const existingProfile = await this.userProfileRepository.findById(
      profileRequest.userId,
    );
    if (!existingProfile) {
      throw new Error('User profile not found');
    }

    // Start transaction for multi-table updates
    const transaction =
      (await this.userProfileRepository.userProfileModel.sequelize?.transaction()) as Transaction;

    try {
      const fieldsToUpdate: Partial<UserProfile> = {};

      if (
        profileRequest.firstName !== undefined &&
        profileRequest.firstName !== existingProfile.firstName
      ) {
        fieldsToUpdate.firstName = profileRequest.firstName;
      }

      if (
        profileRequest.lastName !== undefined &&
        profileRequest.lastName !== existingProfile.lastName
      ) {
        fieldsToUpdate.lastName = profileRequest.lastName;
      }

      if (
        profileRequest.phone !== undefined &&
        profileRequest.phone !== existingProfile.phone
      ) {
        fieldsToUpdate.phone = profileRequest.phone;
      }

      if (
        profileRequest.address !== undefined &&
        profileRequest.address !== existingProfile.address
      ) {
        fieldsToUpdate.address = profileRequest.address;
      }

      // Handle role updates transactionally - only if roleIds changed
      if (profileRequest.roleIds?.length) {
        // Get existing roleIds for comparison
        const existingUserRoles =
          await this.userRoleService.findUserRolesByUserId(
            profileRequest.userId,
          );
        const existingRoleIds = existingUserRoles.map((ur) => ur.roleId).sort();
        const newRoleIds = [...profileRequest.roleIds].sort();

        // Only update if roleIds have changed
        const rolesChanged =
          existingRoleIds.length !== newRoleIds.length ||
          !existingRoleIds.every((id, index) => id === newRoleIds[index]);

        if (rolesChanged) {
          // Call UserRoleService with transaction to handle role updates atomically
          await this.userRoleService.setUserRoles(
            {
              userId: profileRequest.userId,
              roleIds: profileRequest.roleIds,
            },
            transaction,
          );
        }
      }

      let uploadedPhotos: Array<{
        url: string;
        name: string;
        originalName: string;
      }> = [];
      if (profilePicture) {
        //if already had a picture remove old picture from bucket
        uploadedPhotos = await this.ftpService.batchUpload(
          [profilePicture],
          `users/profile/${profileRequest.userId}`,
        );
        fieldsToUpdate.profilePicture = uploadedPhotos[0].name;

        if (existingProfile?.profilePicture?.length) {
          //remove logic
          await this.ftpService.batchDelete([existingProfile.profilePicture]);
        }
      }

      // Update user profile within transaction
      existingProfile.set(fieldsToUpdate);
      await existingProfile.save({ transaction });

      // Update assigned locations (also within transaction context)
      if (profileRequest.assignedLocationIds !== undefined) {
        // await this.entityConfigService.setConfigValues(
        //   ENTITY_TYPE_USER,
        //   profileRequest.userId,
        //   CONFIG_KEY_LOCATION_ID,
        //   (profileRequest.assignedLocationIds ?? []).map(String),
        // );
      }

      // Commit transaction
      await transaction.commit();

      return existingProfile;
    } catch (error) {
      // Rollback transaction on error
      await transaction.rollback();
      throw new Error(
        `Failed to update user profile: ${error instanceof Error ? error.message : String(error)}`,
      );
    }
  }

  async toggleDelete(id: number): Promise<boolean> {
    await this.userProfileRepository.toggleParanoid({ where: { userId: id } });
    return true;
  }
}
