import {
  Table,
  Column,
  DataType,
  Index,
  ForeignKey,
  BelongsTo,
} from 'sequelize-typescript';
import { Role } from './Role';
import { RouteFrontend } from './RouteFrontend';
import { WithAuditDecorators } from '../../core/decorators/audit-fields.decorator';
import { ObjectType } from '@nestjs/graphql';
import { BaseModel, IBaseAttributes } from './base.entity';

export interface RolePermissionFrontendAttributes extends IBaseAttributes {
  id?: number;
  roleId: number;
  routeFrontendId: number;
  permission: number;
}

@WithAuditDecorators()
@ObjectType()
@Table({
  tableName: 'role_permission_frontend',
  timestamps: true,
  paranoid: true,
})
export class RolePermissionFrontend
  extends BaseModel<RolePermissionFrontend, RolePermissionFrontendAttributes>
  implements RolePermissionFrontendAttributes
{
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

  @ForeignKey(() => RouteFrontend)
  @Column({
    field: 'route_frontend_id',
    type: DataType.SMALLINT,
  })
  @Index({
    name: 'route_frontend_id',
    using: 'BTREE',
    order: 'ASC',
    unique: false,
  })
  declare routeFrontendId: number;

  @Column({
    type: DataType.TINYINT,
    comment: 'bitmask: 1=read, 2=create, 4=edit, 8=delete, 15=all',
  })
  declare permission: number;

  @BelongsTo(() => Role)
  Role?: Role;

  @BelongsTo(() => RouteFrontend)
  RouteFrontend?: RouteFrontend;
}
