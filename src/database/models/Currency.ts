import {
  Table,
  Column,
  DataType,
  Index
} from 'sequelize-typescript';
import { BaseModel, IBaseAttributes } from './base.entity';
import { Field, Int, ObjectType } from '@nestjs/graphql';

export interface CurrencyAttributes extends IBaseAttributes {
  currencyId?: number;
  name: string;
  code: string;
  isActive?:boolean;  
}

@ObjectType()
@Table({
  tableName: 'currency',
})
export class Currency
  extends BaseModel<Currency, CurrencyAttributes>
  implements CurrencyAttributes
{
  @Field(() => Int)
  @Column({
    primaryKey: true,
    autoIncrement: true,
    type: DataType.INTEGER,
  })
  @Index({ name: 'PRIMARY', using: 'BTREE', order: 'ASC', unique: true })
  declare currencyId?: number;

  @Field()
  @Column({ type: DataType.STRING(100) })
  declare name: string;

  @Field()
  @Column({
    type: DataType.STRING(3), // ISO code: PKR, USD, EUR
    allowNull: false,
  })
  @Index({
    name: 'uniq_currency_code',
    unique: true,
  })
  declare code: string;

  @Field()
  @Column({ type: DataType.BOOLEAN() })
  declare isActive: boolean;

}
