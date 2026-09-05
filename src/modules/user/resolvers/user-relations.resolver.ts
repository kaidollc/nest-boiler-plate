import { Parent, ResolveField, Resolver } from '@nestjs/graphql';
import { Role, User, UserProfile } from 'src/database/models';
import { UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from 'src/modules/auth/guards';
import { UserProfileService } from '../services/user-profile.service';
import {
  AuthenticatedUserResponseDto,
  UserForAdminResponseDto,
} from 'src/modules/auth/dtos';
import { UserRole } from '../../../database/models/UserRole';
import { UserRoleService } from '../../access-control/services/user-role.service';
import { LocationRepository } from 'src/modules/location/repositories/location.respository';

@UseGuards(JwtAuthGuard)
@Resolver(() => AuthenticatedUserResponseDto)
export class UserRelationsResolver {
  constructor(
    private userProfileService: UserProfileService,
    private userRoleService: UserRoleService,
    private locationRepository: LocationRepository,
  ) {}

  @ResolveField(() => UserProfile)
  async Profile(
    @Parent()
    user: User | AuthenticatedUserResponseDto | UserForAdminResponseDto,
  ): Promise<UserProfile | null> {
    return this.userProfileService.findById(user.id!);
    // return (await this.userProfileService.findById(user.id!))?.toJSON();
  }

  @ResolveField(() => UserProfile)
  async UserRoleMappings(
    @Parent()
    user: User | AuthenticatedUserResponseDto | UserForAdminResponseDto,
  ): Promise<UserRole[]> {
    return this.userRoleService.findUserRolesByUserId(user.id!);
  }

  @ResolveField(() => String, {
    nullable: true,
  })
  async Roles(@Parent() user: User): Promise<string | null | undefined> {
    const roles = await user.$get('UserRoleMappings', {
      include: [{ model: Role, as: 'Role' }],
    });
    return roles?.map((r) => r.Role?.name).join(',') || null;
  }
}

@Resolver(() => AuthenticatedUserResponseDto)
export class AuthenticatedUserResponseDtoResolver extends UserRelationsResolver {
  // Inherits all functionality from UserRelationsResolver
}

@Resolver(() => UserForAdminResponseDto)
export class UserForAdminResolver extends UserRelationsResolver {
  // Inherits all functionality from UserRelationsResolver
}
