/* eslint-disable @typescript-eslint/no-unsafe-argument */
import { forwardRef, HttpException, Inject, Injectable } from '@nestjs/common';
import { UserRepository } from '../repositories/user.repository';
import { CreateUserRequestDto } from '../dtos/create-user.request.dto';
import { User, UserProfile, UserRole } from '../../../database/models';
import { CreateOptions, FindOptions, Op, Sequelize } from 'sequelize';
import {
  CreateUserResponseDto,
  StaffUsersFilterRequestDto,
  UsersFilterRequestDto,
} from '../dtos';
import { ConfigService } from '@nestjs/config';
import { UserStatusEnum } from 'src/core';
import { OtpTokenService, PasswordService } from '../../auth/services';
import { USER } from 'src/database/constants';
import { ApiConstant } from 'src/core/constants/api.constant';
import {
  AuthenticatedUserResponseDto,
  UserForAdminResponseDto,
} from 'src/modules/auth/dtos';
import { orderByClauses } from 'src/modules/gql/base/base.db-clauses.service';
import {
  BaseDateRangeRequest,
  BasePaginationRequest,
} from 'src/modules/gql/base/dto';
import { EnvironmentHelper } from 'src/core/constants/environment.helper';

@Injectable()
export class UserService {
  private readonly MAX_FAILED_ATTEMPTS: number;
  private readonly LOCKOUT_DURATION_MINUTES: number;
  constructor(
    private readonly userRepository: UserRepository,
    private configService: ConfigService,
    @Inject(forwardRef(() => PasswordService))
    private readonly passwordService: PasswordService,
    @Inject(forwardRef(() => OtpTokenService))
    private readonly otpTokenService: OtpTokenService,
    @Inject(USER)
    private userEntityRepo: User,
  ) {
    this.MAX_FAILED_ATTEMPTS = this.configService.get<number>(
      'AUTH_MAX_FAILED_ATTEMPTS',
      5,
    ); // Default to 5
    this.LOCKOUT_DURATION_MINUTES = this.configService.get<number>(
      'AUTH_LOCKOUT_DURATION_MINUTES',
      15,
    ); // Default to 15 minutes
  }

  async validateUser(userName: string): Promise<void> {
    const user = await this.userRepository.findByUsername(userName);
    if (user) {
      throw new Error(`Username '${userName}' already taken`);
    }
  }

  async registerUser(
    input: CreateUserRequestDto,
  ): Promise<CreateUserResponseDto> {
    await this.validateUser(input.username);
    if (
      input.email?.length &&
      (await this.userRepository.findOne({
        where: { email: input.email },
      }))
    ) {
      throw new Error(`Email '${input.email}' already exist`);
    }
    if (input.phone && (input.phone.length > 13 || input.phone.length < 10)) {
      throw new Error(`Phone number must be between 10 and 13 characters`);
    }
    const selfRegister = Boolean(input.password?.length);
    const plainTextPassword = selfRegister
      ? input.password!
      : this.passwordService.generatePlainTextPassword({
          passwordLength: 10,
          includeLowercase: true,
          includeUppercase: true,
          includeNumbers: true,
          includeSymbols: true,
        });
    const encryptedPassword =
      await this.passwordService.generatePasswordHash(plainTextPassword);

    const userData = {
      ...input,
      password: encryptedPassword,
      createdByType: input.createdByType,
      status: selfRegister
        ? ApiConstant.commonSettings.selfRegisterStatus
        : UserStatusEnum.passwordReset,
      UserRoleMappings: input.roleIds?.map((roleId) => ({ roleId })) || [],
      Profile: {
        firstName: input.firstName,
        lastName: input.lastName,
        phone: input.phone,
        address: input.address,
        //TODO: work on profile picture part
        //   profilePicture?: input.pro;
      },
    };

    const transaction = await this.userEntityRepo.sequelize.transaction();
    const createConfig: CreateOptions = {
      include: [
        {
          model: UserRole,
          as: 'UserRoleMappings',
        },
        {
          model: UserProfile,
          as: 'Profile',
        },
      ],
      transaction,
    };
    try {
      const user = await this.userRepository.create(
        userData as any,
        createConfig,
      );

      if (!user.id) {
        throw new Error(`Oops!!!, Something went wrong, User not registered.`);
      }

      // generate OTP
      // TODO otp type=EMAIL by default for now (30th July 2025)
      await this.otpTokenService.generateAndSaveOtpEntry(
        user.id,
        'email',
        transaction,
      );
      await transaction.commit();

      //send otp email/sms
      // TODO: in future take user input. but that will need sms/whatsapp api

      return <CreateUserResponseDto>{
        ...user.toJSON(), // Includes all employee fields and the new userId
        ...(!selfRegister && { oneTimePassword: plainTextPassword }), // Only return for initial creation if truly needed
      };
    } catch (error) {
      await transaction?.rollback(); // Rollback on any error
      if (error instanceof HttpException) {
        throw error; // Re-throw custom HttpExceptions
      }
      // Log the error for debugging
      console.error(`Error onboarding user:`, error);
      throw new Error(
        `Failed to onboard user: ${error || 'An unknown error occurred.'}`,
      );
    }
  }

  // async getMobileAccountTypes(): Promise<
  //   { title: string; subtitle: string; icon: string; roleId: number }[]
  // > {
  //   const defaultTypes = [
  //     {
  //       title: 'SastaBazar',
  //       subtitle: 'Buy grocery.',
  //       icon: 'shopping_cart_outlined',
  //       roleId: ApiConstant.commonSettings.sastaBazarRole,
  //     },
  //     {
  //       title: 'Donor',
  //       subtitle: 'Donate your extra or unused items to help those in need.',
  //       icon: 'volunteer_activism_outlined',
  //       roleId: ApiConstant.commonSettings.donorRole,
  //     },
  //     {
  //       title: 'Donee',
  //       subtitle: 'Receive donated items that can help meet your daily needs.',
  //       icon: 'handshake_outlined',
  //       roleId: ApiConstant.commonSettings.doneeRole,
  //     },
  //   ];

  //   const configValue = await this.entityConfigService.getConfigValue(
  //     ENTITY_TYPE_SYSTEM,
  //     0,
  //     CONFIG_KEY_MOBILE_ACCOUNT_TYPES,
  //   );

  //   if (!configValue) return defaultTypes;

  //   try {
  //     const parsed = JSON.parse(configValue) as {
  //       title: string;
  //       subtitle: string;
  //       icon: string;
  //       roleId: number;
  //     }[];
  //     return Array.isArray(parsed) && parsed.length ? parsed : defaultTypes;
  //   } catch (error) {
  //     console.error('Invalid mobile account types config JSON', error);
  //     return defaultTypes;
  //   }
  // }

  // async setMobileAccountTypes(
  //   accountTypes: {
  //     title: string;
  //     subtitle: string;
  //     icon: string;
  //     roleId: number;
  //   }[],
  // ): Promise<boolean> {
  //   await this.entityConfigService.setConfig(
  //     ENTITY_TYPE_SYSTEM,
  //     0,
  //     CONFIG_KEY_MOBILE_ACCOUNT_TYPES,
  //     JSON.stringify(accountTypes),
  //   );
  //   return true;
  // }

  // async createUser(
  //   userRequest: CreateUserRequestDto,
  //   options?: CreateOptions,
  // ): Promise<User> {
  //   return this.userRepository.createWithStatus(userRequest, options);
  // }

  // async updateUser(
  //   updateUserRequest: UpdateUserRequestDto,
  //   options: UpdateOptions,
  // ): Promise<[number]> {
  //   return this.userRepository.updateUser(updateUserRequest, options);
  // }

  async findUserByUsername(username: string): Promise<User | null> {
    return this.userRepository.findByUsername(username);
  }

  async findUserByEmail(email: string): Promise<User | null> {
    return this.userRepository.findByEmail(email);
  }

  async findUserNameById(id: number): Promise<string | null> {
    const user = await this.userRepository.findById(id);

    if (user) {
      return user.username;
    }
    return null;
  }
  async findUserById(id: number): Promise<AuthenticatedUserResponseDto | null> {
    const user = await this.userRepository.findById(id);

    if (user) {
      const userPayload: AuthenticatedUserResponseDto = {
        id: user.id!,
        email: user.email,
        username: user.username,
        roleIds: user.UserRoleMappings?.map((m) => m.roleId) || [],
        status: <UserStatusEnum>user.status,
        Profile: user.Profile,
      };
      return userPayload;
    }
    return null;
  }

  async findUserByIdForAdmin(
    id: number,
  ): Promise<UserForAdminResponseDto | null> {
    const user = await this.userRepository.findById(id);

    if (user) {
      const userPayload: UserForAdminResponseDto = {
        id: user.id!,
        email: user.email,
        roleIds: user.UserRoleMappings?.map((m) => m.roleId) || [],
        status: <UserStatusEnum>user.status,
        Profile: user.Profile,
        userName: user.username,
        assignedLocationIds: [],
      };
      return userPayload;
    }
    return null;
  }

  /**
   * Records a failed login attempt for a user.
   * Increments failedAttempts, updates lastFailedAttempt, and locks account if threshold is met.
   * @param userId The ID of the user who failed to log in.
   */
  async recordFailedLoginAttempt(userId: number): Promise<void> {
    const user = await this.userRepository.findById(userId);

    if (!user) {
      console.warn(
        `recordFailedLoginAttempt: User with ID ${userId} not found.`,
      );
      return; // Cannot record for a non-existent user
    }

    const currentFailedAttempts = user.failedAttempts || 0;
    const newFailedAttempts = currentFailedAttempts + 1;
    const now = new Date();

    user.failedAttempts = newFailedAttempts;
    user.lastFailedAttempt = now;

    let lockedOut = false;
    const lockoutUntil = new Date(
      now.getTime() + this.LOCKOUT_DURATION_MINUTES * 60 * 1000, // Add minutes to current time
    );
    if (newFailedAttempts >= this.MAX_FAILED_ATTEMPTS) {
      if (EnvironmentHelper.implementAccountLockOnFailedAttempts()) {
        lockedOut = true;
        user.accountLockedUntil = lockoutUntil;
      }
      console.warn(
        `User account ${user.username} (ID: ${userId}) locked until ${lockoutUntil.toISOString()} due to ${newFailedAttempts} failed login attempts.`,
      );
    } else {
      console.log(
        `Recorded failed login attempt for user ${user.username} (ID: ${userId}). Total attempts: ${newFailedAttempts}.`,
      );
    }
    await user.save();
    if (lockedOut)
      throw new Error(
        `User account ${user.username} locked until ${lockoutUntil.toISOString()} due to ${newFailedAttempts} failed login attempts.`,
      );
  }

  /**
   * Resets the failed login attempt count and unlocks the account for a user.
   * This is typically called after a successful login or a manual unlock by an admin.
   * @param userId The ID of the user whose failed attempts should be reset.
   */
  async resetFailedLoginAttempts(userId: number): Promise<void> {
    const user = await this.userRepository.findById(userId);

    if (!user) {
      console.warn(
        `resetFailedLoginAttempts: User with ID ${userId} not found.`,
      );
      return;
    }

    // Only perform update if there are actual failed attempts or a lock to clear
    if ((user.failedAttempts || 0) > 0 || user.accountLockedUntil !== null) {
      user.failedAttempts = 0;
      user.lastFailedAttempt = undefined;
      user.accountLockedUntil = undefined;
      await user.save();
      // await this.userRepository.update(
      //   {
      //     failedAttempts: 0,
      //     lastFailedAttempt: undefined,
      //     accountLockedUntil: undefined,
      //   },
      //   {
      //     where: { id: userId },
      //   },
      // );
      console.log(
        `Reset failed login attempts for user ${user.username} (ID: ${userId}).`,
      );
    } else {
      console.debug(
        `No failed attempts or account lock to reset for user ${user.username} (ID: ${userId}).`,
      );
    }
  }

  /**
   * Resets the failed login attempt count and unlocks the account for a user.
   * This is typically called after a successful login or a manual unlock by an admin.
   * @param userId The ID of the user password will be changed.
   * @param newPassword The new password.
   * @param forceReset if uesr's current status is not set to true, this should be false. This flag is to enforce change password for the first time.
   *  For Admin reset password this should be passed as false
   */
  async changePassword(
    userId: number,
    newPassword: string,
    forceReset: boolean,
  ): Promise<void> {
    const user = await this.userRepository.findById(userId);
    if (!user) {
      console.warn(`changePassword: User with ID ${userId} not found.`);
      throw new Error(`changePassword: User with ID ${userId} not found.`);
    }
    if (forceReset && user.status !== UserStatusEnum.passwordReset) {
      console.error('force-reset-password status does not match');
      throw new Error('Bad request');
    }

    user.password = newPassword;
    user.status = forceReset //if sent true that means user was forced and now he's trying to change the password.
      ? UserStatusEnum.active
      : UserStatusEnum.passwordReset; //when false > admin did reset the password for user hence user should change the password on next login
    await user.save();
  }

  /**
   * Set password from forgot-password flow. Updates password and sets status to active.
   */
  async setPasswordFromForgotPassword(
    userId: number,
    newPasswordHash: string,
  ): Promise<void> {
    const user = await this.userRepository.findById(userId);
    if (!user) {
      throw new Error(`User not found.`);
    }
    user.password = newPasswordHash;
    user.status = UserStatusEnum.active; // Activate user after setting new password
    await user.save();
  }

  async markEmailAsVerified(userId: number) {
    const user = await this.userRepository.findById(userId);
    if (!user) {
      console.warn(`markEmailAsVerified: User with ID ${userId} not found.`);
      return;
    }
    user.emailVerified = true;
    await user.save();
  }

  async findAllUsers(userFilters: UsersFilterRequestDto, roleId: number) {
    return this.userRepository.findAndCountAll({
      where: {
        ...(userFilters?.status && { status: userFilters.status }),
        ...(userFilters?.email && {
          email: { [Op.like]: `%${userFilters.email}%` },
        }),
        ...(userFilters?.username && {
          username: { [Op.like]: `%${userFilters.username}%` },
        }),
        ...(userFilters?.createdByType && {
          createdByType: userFilters.createdByType,
        }),
      },
      include: [
        {
          model: UserRole,
          as: 'UserRoleMappings',
          where: { roleId },
          attributes: ['id'],
        },
        {
          model: UserProfile,
          as: 'Profile',
          // required: true, // ensures join
          where: {
            ...(userFilters?.name && {
              [Op.or]: [
                // Match first name
                { firstName: { [Op.like]: `%${userFilters.name}%` } },
                // Match last name
                { lastName: { [Op.like]: `%${userFilters.name}%` } },
                // Match concatenated full name
                Sequelize.where(
                  Sequelize.fn(
                    'concat',
                    Sequelize.col('Profile.first_name'),
                    ' ',
                    Sequelize.col('Profile.last_name'),
                  ),
                  {
                    [Op.like]: `%${userFilters.name}%`,
                  },
                ),
              ],
            }),
            ...(userFilters?.phone && {
              phone: { [Op.like]: `%${userFilters.phone}%` },
            }),
          },
        },
      ],
      limit: userFilters?.take,
      offset: userFilters?.skip,
      order: orderByClauses.orderBy(
        userFilters.sortByColumn,
        userFilters.sortOrder,
      ),
    });
  }

  async findAllStaffUsers(
    staffUserFilters: StaffUsersFilterRequestDto,
    pagination: BasePaginationRequest,
    includeDeleted?: boolean,
  ) {
    return this.userRepository.findAndCountAll({
      where: {
        ...(staffUserFilters?.status && { status: staffUserFilters.status }),
        ...(staffUserFilters?.email && {
          email: { [Op.like]: `%${staffUserFilters.email}%` },
        }),
        ...(staffUserFilters?.createdByType && {
          createdByType: staffUserFilters.createdByType,
        }),
      },
      paranoid: !includeDeleted,
      include: [
        {
          model: UserRole,
          as: 'UserRoleMappings',
          where: {
            roleId: {
              [Op.notIn]: [
                ...ApiConstant.commonSettings.defaultRolesNotEditable, //admin
                ...ApiConstant.commonSettings.defaultRolesForMobileApp, //recipient/donor/donee(mobile)
              ],
            },
            ...(staffUserFilters?.roleIds?.length && {
              roleId: { [Op.in]: staffUserFilters.roleIds },
            }),
          },
          attributes: ['id'],
        },
        {
          model: UserProfile,
          as: 'Profile',
          // required: true, // ensures join
          where: {
            ...(staffUserFilters?.name && {
              [Op.or]: [
                // Match first name
                { firstName: { [Op.like]: `%${staffUserFilters.name}%` } },
                // Match last name
                { lastName: { [Op.like]: `%${staffUserFilters.name}%` } },
                // Match concatenated full name
                Sequelize.where(
                  Sequelize.fn(
                    'concat',
                    Sequelize.col('Profile.first_name'),
                    ' ',
                    Sequelize.col('Profile.last_name'),
                  ),
                  {
                    [Op.like]: `%${staffUserFilters.name}%`,
                  },
                ),
              ],
            }),
            ...(staffUserFilters?.phone && {
              phone: { [Op.like]: `%${staffUserFilters.phone}%` },
            }),
          },
        },
      ],
      limit: staffUserFilters?.take,
      offset: staffUserFilters?.skip,
      order: orderByClauses.orderBy(
        pagination.sortByColumn,
        pagination.sortOrder,
      ),
    });
  }

  async toggleDelete(id: number): Promise<boolean> {
    await this.userRepository.toggleParanoid({ where: { id } });
    return true;
  }

  async countTotalRegistrations(
    dateRangeFilter: BaseDateRangeRequest,
  ): Promise<number> {
    return this.userRepository.count({
      // where: {
      //   createdAt: {
      //     [Op.gte]: dateRangeFilter.fromDate,
      //     [Op.lt]: dateRangeFilter.toDate,
      //   },
      // },
      distinct: true,
      col: 'id',
      include: [
        {
          model: UserRole,
          as: 'UserRoleMappings',
          where: {
            roleId: {
              [Op.notIn]: [
                ...ApiConstant.commonSettings.defaultRolesNotEditable,
              ],
            },
          },
          attributes: ['id'],
        },
      ],
    } as any);
  }

  async countTotalMobileAppUsers(
    dateRangeFilter: BaseDateRangeRequest,
  ): Promise<number> {
    return this.userRepository.count({
      // where: {
      //   createdAt: {
      //     [Op.gte]: dateRangeFilter.fromDate,
      //     [Op.lt]: dateRangeFilter.toDate,
      //   },
      // },
      distinct: true,
      col: 'id',
      include: [
        {
          model: UserRole,
          as: 'UserRoleMappings',
          where: {
            roleId: {
              [Op.in]: [...ApiConstant.commonSettings.defaultRolesForMobileApp],
            },
          },
          attributes: ['id'],
        },
      ],
    } as any);
  }

  async countTotalWebUsers(
    dateRangeFilter: BaseDateRangeRequest,
  ): Promise<number> {
    const oneMonthAgo = new Date();
    oneMonthAgo.setMonth(oneMonthAgo.getMonth() - 1);

    return this.userRepository.count({
      // where: {
      //   createdAt: {
      //     [Op.gte]: dateRangeFilter.fromDate,
      //     [Op.lt]: dateRangeFilter.toDate,
      //   },
      // },
      include: [
        {
          model: UserRole,
          as: 'UserRoleMappings',
          where: {
            roleId: {
              [Op.notIn]: [
                ...ApiConstant.commonSettings.defaultRolesForMobileApp,
                ...ApiConstant.commonSettings.defaultRolesNotEditable,
              ],
            },
          },
          attributes: ['id'],
        },
      ],
    });
  }
}
