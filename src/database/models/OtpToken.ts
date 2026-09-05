import {
  Table,
  Column,
  Model,
  DataType,
  ForeignKey,
  BelongsTo,
  Index,
} from 'sequelize-typescript';
import { User } from './User'; // adjust path if needed
import { ObjectType } from '@nestjs/graphql';

export interface OtpTokenAttributes {
  id?: number;
  userId: number;
  code: string;
  type: 'email' | 'phone';
  expiresAt: Date;
  verified: number;
  attempts: number;
}

@ObjectType()
@Table({
  tableName: 'otp_tokens',
  timestamps: true,
  paranoid: false,
})
export class OtpToken
  extends Model<OtpTokenAttributes, OtpTokenAttributes>
  implements OtpTokenAttributes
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

  @Column({
    type: DataType.STRING,
    allowNull: false,
  })
  declare code: string;

  @Column({
    type: DataType.ENUM('email', 'phone'),
    allowNull: false,
  })
  declare type: 'email' | 'phone';

  @Column({
    type: DataType.DATE,
    allowNull: false,
  })
  declare expiresAt: Date;

  @Column({
    type: DataType.TINYINT,
    defaultValue: false,
  })
  declare verified: number;

  @Column({
    type: DataType.INTEGER,
    defaultValue: 0,
  })
  declare attempts: number;

  @BelongsTo(() => User)
  declare User: User;
}
