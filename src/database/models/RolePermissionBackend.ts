import {
  Model,
  Table,
  Column,
  DataType,
  Index,
  ForeignKey,
  BelongsTo,
} from 'sequelize-typescript';
import { Role } from './Role';
import { RouteBackend } from './RouteBackend';
import { IBaseAttributes } from './base.entity';
import { WithAuditDecorators } from '../../core/decorators/audit-fields.decorator';
import { ObjectType } from '@nestjs/graphql';

export interface RolePermissionBackendAttributes extends IBaseAttributes {
  id?: number;
  roleId: number;
  routeBackendId: number;
  permission: number;
}
@WithAuditDecorators(false)
@ObjectType()
@Table({
  tableName: 'role_permission_backend',
  timestamps: true,
  paranoid: false,
})
export class RolePermissionBackend
  extends Model<RolePermissionBackend, RolePermissionBackendAttributes>
  implements RolePermissionBackendAttributes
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
  declare id: number;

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

  @ForeignKey(() => RouteBackend)
  @Column({
    field: 'route_backend_id',
    type: DataType.SMALLINT,
  })
  @Index({
    name: 'route_backend_id',
    using: 'BTREE',
    order: 'ASC',
    unique: false,
  })
  declare routeBackendId: number;

  @Column({
    type: DataType.TINYINT,
    comment: 'bitmask: 1=read, 2=create, 4=edit, 8=delete, 15=all',
  })
  declare permission: number;

  @BelongsTo(() => Role)
  Role?: Role;

  @BelongsTo(() => RouteBackend)
  RouteBackend?: RouteBackend;
}
