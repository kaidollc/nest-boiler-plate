import {
  Model,
  Table,
  Column,
  DataType,
  Index,
  HasMany,
} from 'sequelize-typescript';
import { RolePermissionFrontend } from './RolePermissionFrontend';
import { ObjectType } from '@nestjs/graphql';

export interface RouteFrontendAttributes {
  id?: number;
  label?: string;
  module?: string;
  path: string;
  action?: number;
  metadata?: object;
  createdAt?: Date;
  updatedAt?: Date;
}

@ObjectType()
@Table({
  tableName: 'route_frontend',
  timestamps: false,
})
export class RouteFrontend
  extends Model<RouteFrontendAttributes, RouteFrontendAttributes>
  implements RouteFrontendAttributes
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
    type: DataType.STRING(255),
    comment: 'frontend route or screen name',
  })
  declare path: string;

  @Column({
    allowNull: true,
    type: DataType.TINYINT,
    comment:
      'view, edit, assign. Later on use this to show checkboxes in permission screens to admin. Use bitwise',
  })
  declare action?: number;

  @Column({
    allowNull: true,
    type: DataType.JSON,
    comment: 'use for tags, nesting, grouping, filtering',
  })
  declare metadata?: object;

  @Column({
    type: DataType.DATE,
    defaultValue: DataType.NOW,
  })
  declare createdAt?: Date;

  @Column({
    type: DataType.DATE,
    defaultValue: DataType.NOW,
  })
  declare updatedAt?: Date;

  @HasMany(() => RolePermissionFrontend, {
    sourceKey: 'id',
  })
  declare RolePermissionFrontends?: RolePermissionFrontend[];
}
