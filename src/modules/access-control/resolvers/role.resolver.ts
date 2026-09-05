import { Resolver, Args, Mutation, Query, Int } from '@nestjs/graphql';
import { Role } from '../../../database/models';
import { RoleService } from '../services/role.service';
import { CreateRoleRequestDto } from '../dtos/create-role.request.dto';
import { UpdateRoleRequestDto } from '../dtos/update-role.request.dto';
import { SetMetadata, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from 'src/modules/auth/guards';
import { RolesGuard } from '../guards';
import { RolesResponse } from '../dtos';
import { BasePaginationRequest } from 'src/modules/gql/base/dto';

@UseGuards(JwtAuthGuard, RolesGuard)
@Resolver(() => Role)
export class RoleResolver {
  constructor(private roleService: RoleService) {}

  @SetMetadata('routeMetadata', 'createRole')
  @Mutation(() => Role, {
    nullable: true,
  })
  async createRole(
    @Args('createRoleRequest')
    createRoleRequest: CreateRoleRequestDto,
  ): Promise<Role> {
    const createRoleResult =
      await this.roleService.createRole(createRoleRequest);
    return createRoleResult;
  }

  @SetMetadata('routeMetadata', 'roles')
  @Query(() => RolesResponse, { name: 'roles', nullable: true })
  async roles(
    @Args('pagination', {
      type: () => BasePaginationRequest,
      nullable: true,
      defaultValue: new BasePaginationRequest(0, 10, 'createdAt', 'ASC'),
    })
    pagination: BasePaginationRequest,
    @Args('includeDeleted', { type: () => Boolean, nullable: true })
    includeDeleted?: boolean,
  ): Promise<RolesResponse> {
    return this.roleService.paginatedRoles(includeDeleted, pagination);
  }

  @SetMetadata('routeMetadata', 'lkpRoles')
  @Query(() => [Role], { name: 'lkpRoles', nullable: 'itemsAndList' })
  async findRoles(): Promise<Role[]> {
    return this.roleService.findAllRoles();
  }

  @SetMetadata('routeMetadata', 'role')
  @Query(() => Role, { name: 'role' })
  async findRoleById(
    @Args('id', { type: () => Int }) id: number,
  ): Promise<Role> {
    return this.roleService.findRoleById(id);
  }

  @SetMetadata('routeMetadata', 'updateRole')
  @Mutation(() => Role)
  async updateRole(
    @Args('updateRoleRequest')
    updateRoleRequest: UpdateRoleRequestDto,
  ): Promise<Role> {
    return this.roleService.updateRole(updateRoleRequest.id, updateRoleRequest);
  }

  @Mutation(() => Boolean, {
    nullable: true,
    name: 'toggleRole',
  })
  async toggleRole(
    @Args('id', { type: () => Int }) id: number,
    // @Args('active', { type: () => Boolean }) active: boolean,
  ): Promise<boolean> {
    return this.roleService.toggleRole(id);
  }
}
