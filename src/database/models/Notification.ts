import {
  Table,
  Column,
  DataType,
  Index,
  ForeignKey,
} from 'sequelize-typescript';
import { User } from './User';
import { BaseModel, IBaseAttributes } from './base.entity';
import { WithAuditDecorators } from '../../core/decorators/audit-fields.decorator';
import { Field, Int, ObjectType } from '@nestjs/graphql';
import { NotificationTypeEnum } from 'src/core';

export interface NotificationAttributes extends IBaseAttributes {
  id?: number;
  userId?: number | null;
  title?: string;
  message?: string;
  isShowable?: boolean;
  isRead?: boolean;
  redirectAction?: NotificationTypeEnum;
  redirectId?: string;
}

@WithAuditDecorators()
@ObjectType()
@Table({ tableName: 'notification', timestamps: true, paranoid: true })
export class Notification
  extends BaseModel<Notification, NotificationAttributes>
  implements NotificationAttributes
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

  @Field(() => Int, { nullable: true })
  @ForeignKey(() => User)
  @Column({
    field: 'user_id',
    allowNull: true,
    type: DataType.INTEGER,
  })
  @Index({
    name: 'user_id',
    using: 'BTREE',
    order: 'ASC',
    unique: false,
  })
  declare userId?: number | null;

  @Field()
  @Column({ allowNull: true, type: DataType.STRING(255) })
  declare title?: string;

  @Field()
  @Column({ allowNull: true, type: DataType.STRING })
  declare message?: string;

  @Field(() => Boolean, { nullable: true })
  @Column({ allowNull: true, type: DataType.BOOLEAN, defaultValue: '1' })
  declare isShowable?: boolean;

  @Field({ nullable: true })
  @Column({
    allowNull: true,
    type: DataType.ENUM(
      'donation',
      'order_created',
      'order_delivered',
      'cart',
      'item',
      'profile',
      'service',
    ),
  })
  declare redirectAction?: NotificationTypeEnum;

  @Field({ nullable: true })
  @Column({ allowNull: true, type: DataType.CHAR(36) })
  declare redirectId?: string;

  @Field(() => Boolean)
  @Column({ allowNull: true, type: DataType.BOOLEAN, defaultValue: '0' })
  declare isRead?: boolean;
}
