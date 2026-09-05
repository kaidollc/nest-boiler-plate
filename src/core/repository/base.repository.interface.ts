import {
  FindOptions,
  CreateOptions,
  UpdateOptions,
  DestroyOptions,
} from 'sequelize';

export interface IBaseRepository<T> {
  create(data: Partial<T>, options?: CreateOptions): Promise<T>;
  findOne(options: FindOptions<T>): Promise<T | null>;
  findAll(options?: FindOptions<T>): Promise<T[]>;
  findAndCountAll(
    options?: FindOptions<T>,
  ): Promise<{ rows: T[]; count: number }>;
  update(
    data: Partial<T>,
    options: UpdateOptions<T>,
  ): Promise<[affectedCount: number]>;
  delete(options: DestroyOptions<T>): Promise<number>; // affectedCount
}
