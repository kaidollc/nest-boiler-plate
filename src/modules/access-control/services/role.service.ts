import { Injectable, NotFoundException } from '@nestjs/common';
import { RoleRepository } from '../repositories/role.repository';
import { CreateRoleRequestDto } from '../dtos/create-role.request.dto';
import { UpdateRoleRequestDto } from '../dtos/update-role.request.dto';
import { Role } from '../../../database/models';
import { Op } from 'sequelize';
import { ApiConstant } from 'src/core/constants/api.constant';
import { RolesResponse } from '../dtos';
import { BasePaginationRequest } from 'src/modules/gql/base/dto';
import { orderByClauses } from 'src/modules/gql/base/base.db-clauses.service';

@Injectable()
export class RoleService {
  constructor(private readonly roleRepository: RoleRepository) {}

  async createRole(roleRequest: CreateRoleRequestDto): Promise<Role> {
    if (
      ApiConstant.commonSettings.reservedRoleNames.includes(
        roleRequest.name.toLowerCase().trim(),
      )
    ) {
      throw new Error('Reserved role name cannot be used.');
    }
    if (
      (await this.roleRepository.count({
        where: {
          name: roleRequest.name,
        },
      })) > 0
    ) {
      throw new Error(`Role name ${roleRequest.name} already exists`);
    }
    return this.roleRepository.create(roleRequest);
  }

  async paginatedRoles(
    includeDeleted = false,
    pagination: BasePaginationRequest,
  ): Promise<RolesResponse> {
    return await this.roleRepository.findAndCountAll({
      where: {
        id: {
          [Op.notIn]: [
            ...ApiConstant.commonSettings.defaultRolesNotEditable,
            ...ApiConstant.commonSettings.defaultRolesForMobileApp,
          ],
        },
      },
      paranoid: !includeDeleted,
      limit: pagination.take,
      offset: pagination.skip,
      order: orderByClauses.orderBy(
        pagination.sortByColumn,
        pagination.sortOrder,
      ),
    });
  }

  async findAllRoles(): Promise<Role[]> {
    return await this.roleRepository.findAll({
      where: {
        id: {
          [Op.notIn]: [
            ...ApiConstant.commonSettings.defaultRolesNotEditable,
            ...ApiConstant.commonSettings.defaultRolesForMobileApp,
          ],
        },
      },
    });
  }

  async findRoleById(id: number): Promise<Role> {
    const role = await this.roleRepository.findOne({
      where: { id },
      //TODO: work on showing deleted records
      // paranoid: false,
    });
    if (!role) {
      throw new NotFoundException(`Role not found.`);
    }
    return role;
  }

  async updateRole(
    id: number,
    roleRequest: UpdateRoleRequestDto,
  ): Promise<Role> {
    const role = await this.findRoleById(id);
    if (roleRequest.name !== role.name) {
      if (
        ApiConstant.commonSettings.reservedRoleNames.includes(
          roleRequest.name?.toLowerCase().trim() ?? '',
        )
      ) {
        throw new Error('Reserved role name cannot be used.');
      }
      role.name = roleRequest.name?.toLowerCase().trim() ?? '';
    }
    if (roleRequest.description !== role.description)
      role.description = roleRequest.description;
    await role.save();
    return role.toJSON();
  }

  async toggleRole(id: number): Promise<boolean> {
    if (
      [
        ...ApiConstant.commonSettings.defaultRolesNotEditable,
        ...ApiConstant.commonSettings.defaultRolesForMobileApp,
      ].some((roleId) => roleId === id)
    ) {
      throw new Error('Default role cannot be deleted/updated.');
    }
    await this.roleRepository.toggleParanoid({ where: { id } });
    return true;
  }
}
