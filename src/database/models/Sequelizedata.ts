import { Model, Table, Column, DataType, Index } from 'sequelize-typescript';

export interface SequelizedataAttributes {
  name: string;
}

@Table({
  tableName: 'sequelizedata',
  timestamps: false,
})
export class Sequelizedata
  extends Model<SequelizedataAttributes, SequelizedataAttributes>
  implements SequelizedataAttributes
{
  @Column({
    primaryKey: true,
    type: DataType.STRING(255),
  })
  @Index({
    name: 'name',
    using: 'BTREE',
    order: 'ASC',
    unique: true,
  })
  @Index({
    name: 'PRIMARY',
    using: 'BTREE',
    order: 'ASC',
    unique: true,
  })
  name!: string;
}
