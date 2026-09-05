import {
  Table,
  Column,
  DataType
} from 'sequelize-typescript';
import { BaseModel, IBaseAttributes } from './base.entity';
import { Field, Int, ObjectType } from '@nestjs/graphql';

export interface CountryAttributes extends IBaseAttributes {
  countryId?: number;
  name: string;
}

@ObjectType()
@Table({ tableName: 'country' })
export class Country extends BaseModel<Country, CountryAttributes> {
  @Field(() => Int)
  @Column({ primaryKey: true, autoIncrement: true, type: DataType.INTEGER })
  declare countryId?: number;

  @Field()
  @Column({ type: DataType.STRING(100) })
  declare name: string;

}
