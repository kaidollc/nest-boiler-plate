import { Inject, Injectable } from '@nestjs/common';
import { UserRole } from '../../../database/models';
import { RoleRepository, UserRoleRepository } from '../repositories';
import { BulkAssignUserRolesRequestDto } from '../dtos';
import { Op, Transaction } from 'sequelize';
import { USERROLE } from 'src/database/constants';

@Injectable()
export class UserRoleService {
  constructor(
    private readonly userRoleRepository: UserRoleRepository,
    private readonly roleRepository: RoleRepository,
    @Inject(USERROLE)
    private userRoleEntityRepo: UserRole,
  ) {}

  /**
   * Atomic role assignment: Sets EXACTLY the specified roles for a user.
   * - Removes roles not in the new list
   * - Restores soft-deleted roles if needed
   * - Creates only new roles
   * Public method to support both standalone and transactional usage
   */
  async setUserRoles(
    assignUserRole:
      | BulkAssignUserRolesRequestDto
      | { userId: number; roleIds: number[] },
    transaction?: Transaction,
  ): Promise<void> {
    // console.log(transaction);
    // 1. Validate role IDs
    const invalidRoles = await this.validateRoleIds(
      assignUserRole.roleIds,
      transaction,
    );
    console.log('invalidRoles', invalidRoles);
    if (invalidRoles.length > 0) {
      throw new Error(`Invalid role IDs: ${invalidRoles.join(', ')}`);
    }

    // const transaction = await this.userRoleEntityRepo.sequelize.transaction();
    // 2. Remove roles NOT in the new list (soft delete)
    await this.userRoleRepository.softDelete({
      where: {
        userId: assignUserRole.userId,
        roleId: { [Op.notIn]: assignUserRole.roleIds },
      },
      transaction,
    });

    // 3. Handle soft-deleted roles (restore them)
    const rolesToRestore = await this.getSoftDeletedRoles(
      assignUserRole.userId,
      assignUserRole.roleIds,
    );
    if (rolesToRestore.length > 0) {
      await this.userRoleRepository.restore({
        where: { userId: assignUserRole.userId, roleId: rolesToRestore },
        transaction,
      });
    }

    // 4. Create only truly new roles
    const existingRoleIds = await this.getExistingRoleIds(
      assignUserRole.userId,
    );
    console.log('exsit', existingRoleIds);
    const newRoles = assignUserRole.roleIds.filter(
      (roleId) => !existingRoleIds.includes(roleId),
    );

    if (newRoles.length > 0) {
      await this.userRoleRepository.bulkUpsert(
        newRoles.map((roleId) => ({ userId: assignUserRole.userId, roleId })),
        { transaction },
      );
    }
  }

  /**
   * Public API for role assignment (with transaction handling)
   */
  async assignRoles(
    assignUserRole: BulkAssignUserRolesRequestDto,
  ): Promise<boolean> {
    const transaction = await this.userRoleEntityRepo.sequelize.transaction();
    try {
      await this.setUserRoles(assignUserRole, transaction);
      await transaction.commit();
      return true;
    } catch (error) {
      await transaction.rollback();
      throw new Error(`Failed to assign roles: ${error}`);
    }
  }

  // ============ HELPER METHODS ============
  private async validateRoleIds(
    roleIds: number[],
    transaction?: Transaction,
  ): Promise<number[]> {
    const invalidRoles: number[] = [];
    await Promise.all(
      roleIds.map(async (roleId) => {
        const exists = await this.roleRepository.findById(roleId, transaction);
        if (!exists) invalidRoles.push(roleId);
      }),
    );
    return invalidRoles;
  }

  private async getSoftDeletedRoles(
    userId: number,
    roleIds: number[],
  ): Promise<number[]> {
    const softDeletedRoles = await this.userRoleRepository.findAll({
      where: { userId, roleId: roleIds },
      paranoid: false,
    });
    return softDeletedRoles.map((role) => role.roleId);
  }

  private async getExistingRoleIds(userId: number): Promise<number[]> {
    const existingRoles = await this.userRoleRepository.findAll({
      logging: console.log,
      where: { userId },
      attributes: ['roleId'],
      raw: false,
    });
    return existingRoles.map((role) => role.toJSON().roleId);
  }

  async findUserRolesByUserId(
    userId: number,
    includeDeleted = false,
  ): Promise<UserRole[]> {
    return await this.userRoleRepository.findAll({
      where: { userId },
      paranoid: includeDeleted,
    });
  }

  async toggleRole(id: number): Promise<boolean> {
    await this.userRoleRepository.toggleParanoid({ where: { id } });
    return true;
  }
}
