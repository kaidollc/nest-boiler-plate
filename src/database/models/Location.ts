import { Table, Column, DataType, Index } from 'sequelize-typescript';
import { Field, Int, ObjectType } from '@nestjs/graphql';
import { BaseModel, IBaseAttributes } from './base.entity';
import { WithAuditDecorators } from '../../core/decorators/audit-fields.decorator';

export interface LocationAttributes extends IBaseAttributes {
  locationId?: number;
  name: string;
  description?: string;
}

@WithAuditDecorators()
@ObjectType()
@Table({
  tableName: 'location',
  timestamps: true,
  paranoid: true,
})
export class Location
  extends BaseModel<Location, LocationAttributes>
  implements LocationAttributes
{
  @Field(() => Int)
  @Column({
    field: 'locationId',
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
  declare locationId?: number;

  @Field()
  @Column({
    type: DataType.STRING(250),
    allowNull: false,
  })
  declare name: string;

  @Field({ nullable: true })
  @Column({
    type: DataType.STRING(250),
    allowNull: true,
  })
  declare description?: string;
}
