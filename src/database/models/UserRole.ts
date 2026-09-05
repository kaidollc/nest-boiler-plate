import {
  Table,
  Column,
  DataType,
  Index,
  ForeignKey,
  BelongsTo,
} from 'sequelize-typescript';
import { User } from './User';
import { Role } from './Role';
import { BaseModel, IBaseAttributes } from './base.entity';
import { WithAuditDecorators } from '../../core/decorators/audit-fields.decorator';
import { Field, Int, ObjectType } from '@nestjs/graphql';

export interface UserRoleAttributes extends IBaseAttributes {
  id?: number;
  userId: number;
  roleId: number;
}

@WithAuditDecorators()
@ObjectType()
@Table({
  tableName: 'user_role',
  timestamps: true,
  paranoid: true,
})
export class UserRole
  extends BaseModel<UserRole, UserRoleAttributes>
  implements UserRoleAttributes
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
  declare id?: number;

  @Field(() => Int)
  @ForeignKey(() => User)
  @Column({
    field: 'user_id',
    type: DataType.INTEGER,
  })
  @Index({
    name: 'user_id',
    using: 'BTREE',
    order: 'ASC',
    unique: false,
  })
  declare userId: number;

  @Field(() => Int)
  @ForeignKey(() => Role)
  @Column({
    field: 'role_id',
    type: DataType.INTEGER,
  })
  @Index({
    name: 'role_id',
    using: 'BTREE',
    order: 'ASC',
    unique: false,
  })
  declare roleId: number;

  @BelongsTo(() => Role, { foreignKey: 'role_id' })
  declare Role?: Role;

  @BelongsTo(() => User, { foreignKey: 'user_id', as: 'TargetUser' })
  declare TargetUser?: User;
}
