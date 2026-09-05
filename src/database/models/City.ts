import {
  Table,
  Column,
  DataType,
  Index,
  ForeignKey,
  BelongsTo,
} from 'sequelize-typescript';
import { BaseModel, IBaseAttributes } from './base.entity';
import { Field, Int, ObjectType } from '@nestjs/graphql';
import { State } from './State';

export interface CityAttributes extends IBaseAttributes {
  cityId?: number;
  name: string;
  stateId?: any;
}

@ObjectType()
@Table({ tableName: 'city' })
export class City extends BaseModel<City, CityAttributes> {
  @Field(() => Int)
  @Column({ primaryKey: true, autoIncrement: true, type: DataType.INTEGER })
  declare cityId?: number;

  @Field()
  @Column({ type: DataType.STRING(100) })
  declare name: string;

  @ForeignKey(() => State)
  @Field(() => Int, { nullable: true })
  @Column({ type: DataType.INTEGER })
  declare stateId?: number;

  @Field(() => State, { nullable: true })
  @BelongsTo(() => State, { as: 'state', foreignKey: 'stateId' })
  declare state?: State;
}

