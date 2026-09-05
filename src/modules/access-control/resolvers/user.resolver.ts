import { Resolver, Mutation, Args } from '@nestjs/graphql';
import { SetMetadata, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from 'src/modules/auth/guards';
import { CurrentUser, IToken, UserCreatedByEnum } from 'src/core';
import { CreateUserResponseDto } from '../../user/dtos';
import { RolesGuard } from '../guards';
import { CreateUserRequestDto } from '../../user/dtos';
import { UserService } from '../../user/services';
import { BulkAssignUserRolesRequestDto } from '../dtos';
import { UserRoleService } from '../services/user-role.service';

@Resolver()
export class UserResolver {
  constructor(
    private readonly userService: UserService,
    private readonly userRoleService: UserRoleService,
  ) {}

  @SetMetadata('routeMetadata', 'registerUser')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Mutation(() => CreateUserResponseDto, {
    description:
      'Registers user (recipient/donor/donee) with roleId 3/4/5 or "staff users" respectively.',
  })
  async registerUser(
    @CurrentUser() user: IToken,
    @Args('registerUserRequest') registerUserRequest: CreateUserRequestDto,
  ): Promise<CreateUserResponseDto> {
    if (registerUserRequest.password?.length) {
      console.error(`password is auto generated`);
      throw new Error('Bad Request');
    }
    registerUserRequest.createdByType = UserCreatedByEnum.user;
    // @typescript-eslint/no-unsafe-enum-comparison
    return this.userService.registerUser(registerUserRequest);
  }

  @SetMetadata('routeMetadata', 'assignRoles')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Mutation(() => Boolean)
  async assignRoles(
    @Args('assignRolesRequest') input: BulkAssignUserRolesRequestDto,
  ): Promise<boolean> {
    //TODO if really need to force create mechanism, input.user should not have any roles assigned yet. if there's any throw error that "Use update method"
    await this.userRoleService.assignRoles(input);
    return true;
  }

  //NOTE use this method for update.
  @SetMetadata('routeMetadata', 'updateUserRoles')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Mutation(() => Boolean)
  async updateUserRoles(
    @Args('updateRolesRequest') input: BulkAssignUserRolesRequestDto,
  ): Promise<boolean> {
    await this.userRoleService.assignRoles(input);
    return true;
  }
}
