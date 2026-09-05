import { Resolver, Mutation, Query, Args, Int } from '@nestjs/graphql';
import { SetMetadata, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from 'src/modules/auth/guards';
import {
  ApiConstant,
  CurrentUser,
  IToken,
  ITokenWithHelpers,
  UserCreatedByEnum,
} from 'src/core';
import { CreateUserResponseDto } from '../dtos/create-user.response.dto';
import { RolesGuard } from '../../../modules/access-control/guards';
import {
  CreateUserRequestDto,
  UsersFilterRequestDto,
  UsersResponse,
} from '../dtos';
import { UserService } from '../services';
import { UserForAdminResponseDto } from 'src/modules/auth/dtos';

@Resolver()
export class RecipientResolver {
  constructor(private readonly userService: UserService) {}

  @SetMetadata('routeMetadata', 'registerRecipient')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Mutation(() => CreateUserResponseDto)
  async registerRecipient(
    @CurrentUser() user: IToken,
    @Args('recipientRequest') recipientRequest: CreateUserRequestDto,
  ): Promise<CreateUserResponseDto> {
    if (recipientRequest.password?.length) {
      console.error(`password is auto generated`);
      throw new Error('Bad Request');
    }
    recipientRequest.createdByType = UserCreatedByEnum.user;
    // @typescript-eslint/no-unsafe-enum-comparison
    return this.userService.registerUser(recipientRequest);
  }

  @SetMetadata('routeMetadata', 'selfRegisterRecipient')
  @Mutation(() => CreateUserResponseDto)
  async selfRegisterRecipient(
    @Args('recipientRequest') recipientRequest: CreateUserRequestDto,
  ): Promise<CreateUserResponseDto> {
    if (!recipientRequest.password?.length) {
      console.error(`password is required`);
      throw new Error('Password is required');
    }
    recipientRequest.createdByType = UserCreatedByEnum.self;
    recipientRequest.roleIds = [
      ...ApiConstant.commonSettings.defaultRolesForMobileApp,
    ];
    // @typescript-eslint/no-unsafe-enum-comparison
    return this.userService.registerUser(recipientRequest);
  }

  @SetMetadata('routeMetadata', 'recipients')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Query(() => UsersResponse)
  async recipients(
    @Args('recipientsFilterRequest')
    recipientsFilterRequest: UsersFilterRequestDto,
    @CurrentUser() currentUser: ITokenWithHelpers,
  ): Promise<UsersResponse> {
    if (!currentUser.isAdminOrSaasAdmin())
      throw new Error('Resource not permitted');
    return this.userService.findAllUsers(
      recipientsFilterRequest,
      ApiConstant.commonSettings.sastaBazarRole,
    );
  }

  @SetMetadata('routeMetadata', 'user')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Query(() => UserForAdminResponseDto)
  async user(
    @Args('userId', { type: () => Int })
    userId: number,
    @CurrentUser() currentUser: ITokenWithHelpers,
  ): Promise<UserForAdminResponseDto | null> {
    if (!currentUser.isAdminOrSaasAdmin())
      throw new Error('Resource not permitted');
    return this.userService.findUserByIdForAdmin(userId);
  }
}
