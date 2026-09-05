import { Resolver, Mutation, Args, Query, Int } from '@nestjs/graphql';
import { UserProfile } from '../../../database/models';
import { SetMetadata, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from 'src/modules/auth/guards';
import { CurrentUser, IToken, ITokenWithHelpers } from 'src/core';
import { RolesGuard } from '../../../modules/access-control/guards';
import { UserProfileService, UserService } from '../services';
import {
  AuthenticatedUserResponseDto,
  UserForAdminResponseDto,
} from 'src/modules/auth/dtos';
import {
  StaffUsersFilterRequestDto,
  UpdateUserProfileRequestDto,
  UsersFilterRequestDto,
  UsersResponse,
} from '../dtos';
import { FileUpload } from 'graphql-upload/processRequest.mjs';
import GraphQLUpload from 'graphql-upload/GraphQLUpload.mjs';
import { FtpService } from 'src/modules/common/services';
import { BasePaginationRequest } from 'src/modules/gql/base/dto/base.pagination-request.dto';

@UseGuards(JwtAuthGuard, RolesGuard)
@Resolver()
export class UserResolver {
  constructor(
    private readonly userService: UserService,
    private readonly userProfileService: UserProfileService,
    private readonly ftpService: FtpService,
  ) {}

  //@SetMetadata('routeMetadata', 'user')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Query(() => AuthenticatedUserResponseDto, { nullable: true })
  async user(
    @CurrentUser() user: IToken, // extracted from JWT
    @Args('userId', { type: () => Int }) userId: number,
  ): Promise<AuthenticatedUserResponseDto | null> {
    // @typescript-eslint/no-unsafe-enum-comparison
    return this.userService.findUserById(userId);
  }

  //saasadmin/admin only
  //@SetMetadata('routeMetadata', 'user')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Query(() => UserForAdminResponseDto, {
    nullable: true,
    description: 'Fetch user by Id for Admin only.',
  })
  async getUserForAdmin(
    @CurrentUser() user: IToken, // extracted from JWT
    @Args('userId', { type: () => Int }) userId: number,
  ): Promise<UserForAdminResponseDto | null> {
    // @typescript-eslint/no-unsafe-enum-comparison
    return this.userService.findUserByIdForAdmin(userId);
  }

  @Mutation(() => String)
  testMutation(@CurrentUser() user: IToken): string {
    console.log('Test mutation hit', user);
    return 'Hello from mutation' + user.userId;
  }

  @SetMetadata('routeMetadata', 'updateUserProfile')
  @Mutation(() => UserProfile)
  async updateUserProfile(
    @CurrentUser() user: ITokenWithHelpers,
    @Args('updateUserProfileRequest')
    profileRequest: UpdateUserProfileRequestDto,
    @Args({
      name: 'profilePicture',
      type: () => [GraphQLUpload],
      nullable: true,
    })
    profilePictureUpload: Promise<FileUpload>[],
  ) {
    if (profilePictureUpload?.length && profilePictureUpload?.length !== 1) {
      throw new Error('Exactly one profile picture must be uploaded');
    }
    // if (user.userId !== profileRequest.userId) {
    //   throw new Error('Unauthorized profile update attempt');
    // }

    let profilePictureUrl:
      | {
          buffer: Buffer;
          originalname: string;
          mimetype: string;
        }
      | undefined = undefined;
    if (profilePictureUpload) {
      const resolvedUpload = profilePictureUpload;
      [profilePictureUrl] =
        await this.ftpService.processUploads(resolvedUpload);
    }
    if (user.isMobileUser()) profileRequest.userId = user.userId;
    return this.userProfileService.updateUserProfile(
      profileRequest,
      profilePictureUrl,
    );
  }

  @Mutation(() => Boolean)
  async deleteUser(@Args('userId', { type: () => Int }) userId: number) {
    const success = await this.userService.toggleDelete(userId);
    if (success) await this.userProfileService.toggleDelete(userId);
    return true;
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Query(() => UsersResponse)
  async donors(
    @Args('donorsFilterRequest')
    donorsFilterRequest: UsersFilterRequestDto,
    @CurrentUser() currentUser: ITokenWithHelpers,
  ): Promise<UsersResponse> {
    if (!currentUser.isAdminOrSaasAdmin())
      throw new Error('Resource not permitted');
    return this.userService.findAllUsers(donorsFilterRequest, 4);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Query(() => UsersResponse)
  async donees(
    @Args('doneesFilterRequest')
    doneesFilterRequest: UsersFilterRequestDto,
    @CurrentUser() currentUser: ITokenWithHelpers,
  ): Promise<UsersResponse> {
    if (!currentUser.isAdminOrSaasAdmin())
      throw new Error('Resource not permitted');
    return this.userService.findAllUsers(doneesFilterRequest, 5);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Query(() => UsersResponse)
  async staffUsers(
    @CurrentUser() currentUser: ITokenWithHelpers,
    @Args('filter', {
      type: () => StaffUsersFilterRequestDto,
      nullable: true,
    })
    staffUsersFilterRequest: StaffUsersFilterRequestDto,
    @Args('pagination', {
      type: () => BasePaginationRequest,
      nullable: true,
      defaultValue: new BasePaginationRequest(0, 10, 'createdAt', 'ASC'),
    })
    pagination: BasePaginationRequest,
    @Args('includeDeleted', {
      type: () => Boolean,
      nullable: true,
      defaultValue: false,
    })
    includeDeleted?: boolean,
  ): Promise<UsersResponse> {
    if (!currentUser.isAdminOrSaasAdmin())
      throw new Error('Resource not permitted');
    return this.userService.findAllStaffUsers(
      staffUsersFilterRequest,
      pagination,
      includeDeleted,
    );
  }

  // @UseGuards(JwtAuthGuard, RolesGuard)
  // @Mutation(() => Boolean)
  // async updateMobileAccountTypes(
  //   @CurrentUser() currentUser: ITokenWithHelpers,
  //   @Args('accountTypes', { type: () => [AccountTypeInputDto] })
  //   accountTypes: AccountTypeInputDto[],
  // ): Promise<boolean> {
  //   if (!currentUser.isSaasAdmin()) throw new Error('Resource not permitted');
  //   return this.userService.setMobileAccountTypes(accountTypes);
  // }
}
