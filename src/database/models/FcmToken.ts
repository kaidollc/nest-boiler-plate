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

export interface FcmTokenAttributes extends IBaseAttributes {
  id?: number;
  userId?: number;
  fcmToken?: string;
  platformType?: string;
  deviceId?: string;
  voipToken?: string;
}

@WithAuditDecorators()
@ObjectType()
@Table({ tableName: 'fcm_token', timestamps: true, paranoid: true })
export class FcmToken
  extends BaseModel<FcmToken, FcmTokenAttributes>
  implements FcmTokenAttributes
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
  declare userId?: number;

  @Column({ field: 'fcm_token', allowNull: true, type: DataType.TEXT })
  declare fcmToken?: string;

  @Column({
    allowNull: true,
    type: DataType.ENUM('ios', 'android', 'web', 'windows', 'linux', 'fuchsia'),
  })
  declare platformType?: string;

  @Column({ allowNull: true, type: DataType.STRING(255) })
  declare deviceId?: string;

  @Column({ allowNull: true, type: DataType.STRING(255) })
  declare voipToken?: string;
}
