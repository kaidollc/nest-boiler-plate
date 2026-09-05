import {
  Table,
  Column,
  DataType,
  Index,
  ForeignKey,
  BelongsTo,
  HasMany,
} from 'sequelize-typescript';
import { BaseModel, IBaseAttributes } from './base.entity';
import { Field, Int, ObjectType } from '@nestjs/graphql';
import { Country } from './Country';
import { City } from './City';

export interface StateAttributes extends IBaseAttributes {
  stateId?: number;
  name: string;
  countryId?: any;
}

@ObjectType()
@Table({ tableName: 'state' })
export class State extends BaseModel<State, StateAttributes> {
  @Field(() => Int)
  @Column({ primaryKey: true, autoIncrement: true, type: DataType.INTEGER })
  declare stateId?: number;

  @Field()
  @Column({ type: DataType.STRING(100) })
  declare name: string;

  @ForeignKey(() => Country)
  @Field(() => Int, { nullable: true })
  @Column({ type: DataType.INTEGER })
  declare countryId?: number;

  @Field(() => Country, { nullable: true })
  @BelongsTo(() => Country, { as: 'country', foreignKey: 'countryId' })
  declare country?: Country;

  @Field(() => [City], { nullable: true })
  @HasMany(() => City, { foreignKey: 'stateId', as: 'cities' })
  declare cities?: City[];
}

