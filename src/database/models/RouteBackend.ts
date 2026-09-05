import {
  Model,
  Table,
  Column,
  DataType,
  Index,
  HasMany,
} from 'sequelize-typescript';
import { RolePermissionBackend } from './RolePermissionBackend';
import { ObjectType } from '@nestjs/graphql';

export interface RouteBackendAttributes {
  id?: number;
  label?: string;
  module?: string;
  path: string;
  metadata?: object;
  createdAt?: Date;
  updatedAt?: Date;
}

@ObjectType()
@Table({
  tableName: 'route_backend',
  timestamps: false,
})
export class RouteBackend
  extends Model<RouteBackendAttributes, RouteBackendAttributes>
  implements RouteBackendAttributes
{
  @Column({
    primaryKey: true,
    autoIncrement: true,
    type: DataType.SMALLINT,
  })
  @Index({
    name: 'PRIMARY',
    using: 'BTREE',
    order: 'ASC',
    unique: true,
  })
  declare id: number;

  @Column({
    allowNull: true,
    type: DataType.STRING(100),
    comment: 'Human-readable name',
  })
  declare label?: string;

  @Column({
    allowNull: true,
    type: DataType.STRING(100),
  })
  declare module?: string;

  @Column({
    allowNull: true,
    type: DataType.JSON,
    comment: 'use for tags, nesting, grouping, filtering',
  })
  declare metadata?: object;

  @Column({
    type: DataType.STRING(255),
    comment: 'backend route',
  })
  declare path: string;

  @Column({
    field: 'createdAt',
    type: DataType.DATE,
    defaultValue: DataType.NOW,
  })
  declare createdAt?: Date;

  @Column({
    field: 'updatedAt',
    type: DataType.DATE,
    defaultValue: null,
    allowNull: true,
  })
  declare updatedAt?: Date;

  @HasMany(() => RolePermissionBackend, {
    sourceKey: 'id',
  })
  declare RolePermissionBackends?: RolePermissionBackend[];
}
