import {
  Table,
  Column,
  DataType,
  ForeignKey,
  BelongsTo,
  Index,
} from 'sequelize-typescript';
import { User } from './User';
import { WithAuditDecorators } from '../../core/decorators/audit-fields.decorator';
import { Field, Int, ObjectType } from '@nestjs/graphql';
import { BaseModel, IBaseAttributes } from './base.entity';

export interface UserProfileAttributes extends IBaseAttributes {
  id?: number;
  userId: number;
  firstName: string;
  lastName?: string;
  phone?: string;
  address?: string;
  profilePicture?: string;
}

@WithAuditDecorators()
@ObjectType()
@Table({ tableName: 'user_profile', timestamps: true, paranoid: true })
export class UserProfile
  extends BaseModel<UserProfile, UserProfileAttributes>
  implements UserProfileAttributes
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

  @Field()
  @Column({ field: 'first_name', type: DataType.STRING(100) })
  declare firstName: string;

  @Field(() => String, { nullable: true })
  @Column({ field: 'last_name', type: DataType.STRING(100) })
  declare lastName?: string;

  @Field(() => String, { nullable: true })
  @Column({ type: DataType.STRING(13) })
  declare phone?: string;

  @Field(() => String, { nullable: true })
  @Column({ type: DataType.TEXT })
  declare address?: string;

  @Field(() => String, { nullable: true })
  @Column({ field: 'profile_picture', type: DataType.STRING(255) })
  declare profilePicture?: string;

  @Field(() => String, { nullable: true })
  get fullName(): string {
    return [this.firstName, this.lastName].filter(Boolean).join(' ');
  }

  @BelongsTo(() => User)
  User!: User;
}
