import { Table, Column, DataType, Index, HasMany } from 'sequelize-typescript';
import { UserRole } from './UserRole';
import { RolePermissionFrontend } from './RolePermissionFrontend';
import { RolePermissionBackend } from './RolePermissionBackend';
import { BaseModel, IBaseAttributes } from './base.entity';
import { WithAuditDecorators } from '../../core/decorators/audit-fields.decorator';
import { Field, Int, ObjectType } from '@nestjs/graphql';

export interface RoleAttributes extends IBaseAttributes {
  id?: number;
  name: string;
  description?: string;
}

@WithAuditDecorators()
@ObjectType()
@Table({
  tableName: 'role',
  timestamps: true,
  paranoid: true,
})
export class Role
  extends BaseModel<Role, RoleAttributes>
  implements RoleAttributes
{
  @Field(() => Int)
  @Column({
    primaryKey: true,
    autoIncrement: true,
    type: DataType.INTEGER,
  })
  @Index({
    name: 'PRIMARY',
    using: 'BTREE',
    order: 'ASC',
    unique: true,
  })
  declare id: number;

  @Field()
  @Column({
    type: DataType.STRING(100),
  })
  @Index({
    name: 'name',
    using: 'BTREE',
    order: 'ASC',
    unique: true,
  })
  declare name: string;

  @Field({ nullable: true })
  @Column({
    allowNull: true,
    type: DataType.STRING(500),
  })
  declare description?: string;

  @HasMany(() => UserRole, {
    sourceKey: 'id',
  })
  UserRoles?: UserRole[];

  @HasMany(() => RolePermissionFrontend, {
    sourceKey: 'id',
  })
  RolePermissionFrontends?: RolePermissionFrontend[];

  @HasMany(() => RolePermissionBackend, {
    sourceKey: 'id',
  })
  RolePermissionBackends?: RolePermissionBackend[];
}
