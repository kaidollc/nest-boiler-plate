import {
  Table,
  Column,
  DataType,
  Index,
  HasMany,
  HasOne,
} from 'sequelize-typescript';
import { UserRole } from './UserRole'; //resolve role

import { UserCreatedByEnum, UserStatusEnum } from 'src/core';
import { WithAuditDecorators } from '../../core/decorators/audit-fields.decorator';
import { Field, Int, ObjectType } from '@nestjs/graphql';
import { BaseModel, IBaseAttributes } from './base.entity';
import { UserProfile } from './UserProfile';
import { OtpToken } from './OtpToken';

export interface UserAttributes extends IBaseAttributes {
  id?: number;
  username: string;
  email?: string;
  password: string;
  emailVerified: boolean;
  phoneVerified: boolean;
  failedAttempts?: number;
  lastFailedAttempt?: Date;
  accountLockedUntil?: Date;
  mfaEnabled?: number;
  mfaMethods?: object;
  mfaSecret?: string;
  mfaVerificationCode?: string;
  mfaCodeExpiry?: Date;
  mfaVerified?: number;
  status?: string;
  createdByType: string;
}

@WithAuditDecorators()
@ObjectType()
@Table({
  tableName: 'user',
  timestamps: true,
  paranoid: true,
})
export class User
  extends BaseModel<User, UserAttributes>
  implements UserAttributes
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

  @Field()
  @Column({
    type: DataType.STRING(50),
  })
  @Index({
    name: 'username',
    using: 'BTREE',
    order: 'ASC',
    unique: true,
  })
  declare username: string;

  @Column({
    allowNull: true,
    type: DataType.STRING(100),
  })
  @Index({
    name: 'email',
    using: 'BTREE',
    order: 'ASC',
  })
  declare email?: string;

  @Column({
    type: DataType.STRING(255),
  })
  declare password: string;

  @Column({
    field: 'email_verified',
    type: DataType.BOOLEAN,
    defaultValue: false,
  })
  declare emailVerified: boolean;

  @Column({
    field: 'phone_verified',
    type: DataType.BOOLEAN,
    defaultValue: false,
  })
  declare phoneVerified: boolean;

  @Column({
    field: 'failed_attempts',
    type: DataType.TINYINT,
    defaultValue: 0,
  })
  declare failedAttempts?: number;

  @Column({
    field: 'last_failed_attempt',
    allowNull: true,
    type: DataType.DATE,
  })
  declare lastFailedAttempt?: Date;

  @Column({
    field: 'account_locked_until',
    allowNull: true,
    type: DataType.DATE,
  })
  declare accountLockedUntil?: Date;

  @Column({
    field: 'mfa_enabled',
    type: DataType.TINYINT,
    defaultValue: 0,
  })
  declare mfaEnabled?: number;

  @Column({
    field: 'mfa_methods',
    allowNull: true,
    type: DataType.JSON,
    comment:
      '{\n                    "enabled_methods": ["sms", "email", "whatsapp"],\n                    "preferred_method": "email",\n                    "verification_status": {\n                      "sms": false,\n                      "email": true,\n                      "whatsapp": false\n                    },\n                    "last_used": {\n                      "sms": null,\n                      "email": "2025-06-18T12:30:00Z",\n                      "whatsapp": null\n                    }\n                  }',
  })
  declare mfaMethods?: object;

  @Column({
    field: 'mfa_secret',
    allowNull: true,
    type: DataType.STRING,
  })
  declare mfaSecret?: string;

  @Column({
    field: 'mfa_verification_code',
    allowNull: true,
    type: DataType.STRING(10),
  })
  declare mfaVerificationCode?: string;

  @Column({
    field: 'mfa_code_expiry',
    allowNull: true,
    type: DataType.DATE,
  })
  declare mfaCodeExpiry?: Date;

  @Column({
    field: 'mfa_verified',
    allowNull: true,
    type: DataType.TINYINT,
    defaultValue: 0,
  })
  declare mfaVerified?: number;

  @Field(() => UserStatusEnum)
  @Column({
    type: DataType.ENUM('active', 'disabled', 'pending', 'passwordReset'),
    defaultValue: UserStatusEnum.active,
  })
  declare status?: UserStatusEnum;

  @Field(() => UserCreatedByEnum)
  @Column({
    field: 'createdBy_type',
    type: DataType.ENUM('user', 'system', 'seed'),
    defaultValue: UserCreatedByEnum.user,
  })
  declare createdByType: UserCreatedByEnum;

  @HasMany(() => UserRole, {
    foreignKey: 'user_id',
    sourceKey: 'id',
    as: 'UserRoleMappings',
  })
  UserRoleMappings?: UserRole[];

  @Field(() => UserProfile)
  @HasOne(() => UserProfile, {
    foreignKey: 'user_id',
    sourceKey: 'id',
    as: 'Profile',
  })
  declare Profile: UserProfile;

  @HasMany(() => OtpToken)
  OtpTokens!: OtpToken[];
}
