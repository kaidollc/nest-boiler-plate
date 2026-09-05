import { Table, Column, DataType, Index } from 'sequelize-typescript';
import { WithAuditDecorators } from '../../core/decorators/audit-fields.decorator';
import { Field, Int, ObjectType } from '@nestjs/graphql';
import { BaseModel, IBaseAttributes } from './base.entity';

export interface UnitAttributes extends IBaseAttributes {
  id?: number;
  name: string;
  description?: string;
}

@WithAuditDecorators()
@ObjectType()
@Table({
  tableName: 'unit',
  timestamps: true,
  paranoid: true,
})
export class Unit
  extends BaseModel<Unit, UnitAttributes>
  implements UnitAttributes
{
  @Field(() => Int)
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
  declare id?: number;

  @Field()
  @Column({
    type: DataType.STRING(200),
    comment: 'e.g., kg, bottle, liter',
  })
  declare name: string;

  @Field({ nullable: true })
  @Column({
    allowNull: true,
    type: DataType.STRING(500),
  })
  declare description?: string;
}
