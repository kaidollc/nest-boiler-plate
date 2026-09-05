/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-call */
import {
  Model,
  FindOptions,
  CreateOptions,
  UpdateOptions,
  DestroyOptions,
  BulkCreateOptions,
  Transaction,
  Sequelize,
  SaveOptions,
  Op,
} from 'sequelize';
import { IBaseRepository } from './base.repository.interface';
import { ModelCtor } from 'sequelize-typescript';

export abstract class BaseRepository<
  T extends Model,
> implements IBaseRepository<T> {
  constructor(protected readonly model: ModelCtor<any>) { }
  async create(data: Partial<T>, options?: CreateOptions): Promise<T> {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-return
    return await this.model.create(data as any, options);
  }

  async bulkCreate(
    data: Partial<T>[],
    options?: BulkCreateOptions & {
      excludeDuplicates?: boolean; // Optional: Skip duplicates
      uniqueFields?: (keyof T)[]; // Fields to check for uniqueness
      transaction?: Transaction;
    },
  ): Promise<T[]> {
    const {
      excludeDuplicates = false,
      uniqueFields = [],
      transaction,
      ...bulkOptions
    } = options || {};

    // 1. Filter duplicates if enabled
    let filteredData = data;
    if (excludeDuplicates && uniqueFields.length > 0) {
      const existingRecords = await this.model.findAll({
        attributes: uniqueFields as string[],
        where: {
          [Op.or]: data.map((item) =>
            Object.fromEntries(
              uniqueFields.map((field) => [field, item[field]]),
            ),
          ),
        },
        transaction,
      });

      filteredData = data.filter(
        (item) =>
          !existingRecords.some((record) =>
            uniqueFields.every(
              // eslint-disable-next-line @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-member-access
              (field) => record.get(field as string) === item[field],
            ),
          ),
      );
    }

    // 2. Perform bulk insert
    if (filteredData.length === 0) {
      return [];
    }

    return this.model.bulkCreate(filteredData as any[], {
      ...bulkOptions,
      transaction,
    }) as Promise<T[]>;
  }

  async bulkUpsert(
    data: Partial<T>[],
    options?: BulkCreateOptions & {
      uniqueFields?: (keyof T)[];
      transaction?: Transaction;
    },
  ): Promise<T[]> {
    const { transaction, ...bulkOptions } = options || {};
    if (data.length === 0) return [];

    return this.model.bulkCreate(data as any[], {
      ...bulkOptions,
      transaction,
      updateOnDuplicate:
        options?.updateOnDuplicate || Object.keys(this.model.rawAttributes),
      // this tells Sequelize which fields to update if duplicate
    }) as Promise<T[]>;
  }

  async findOne(options: FindOptions<T>): Promise<T | null> {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-return,
    return await this.model.findOne(options);
  }

  async findAll(options?: FindOptions<T>): Promise<T[]> {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-return
    return this.model.findAll(options);
  }

  async findAndCountAll(options?: FindOptions<T>): Promise<{
    rows: T[];
    count: number;
  }> {
    // @typescript-eslint/no-unsafe-return
    return this.model.findAndCountAll(options);
  }

  async update(data: Partial<T>, options: UpdateOptions<T>): Promise<[number]> {
    return this.model.update(data, options) as Promise<[number]>;
  }

  // async updateEntity(id: number, data: Partial<T>): Promise<T | null> {
  //   const instance = await this.model.findByPk(id);
  //   if (!instance) return null;

  //   instance.set(data);
  //   await instance.save(); // 🔥 Triggers @BeforeUpdate

  //   return instance;
  // }

  async delete(options: DestroyOptions<T>): Promise<number> {
    return this.model.destroy(options);
  }

  async restore(options: DestroyOptions<T>): Promise<number> {
    const instances = await this.model.findAll({
      ...options,
      paranoid: false,
    });

    // eslint-disable-next-line @typescript-eslint/no-unsafe-return
    const restorePromises = instances.map((instance) => instance?.restore());
    await Promise.all(restorePromises);

    return instances.length;
  }

  /**
   * Toggles the deleted state of record(s).
   * Deletes active records and restores soft-deleted ones.
   * @returns Number of affected records
   */
  // async toggleParanoid(options: DestroyOptions<T>): Promise<number> {
  //   // First find all matching records (including soft-deleted)
  //   const instances = await this.model.findAll({
  //     ...options,
  //     paranoid: false,
  //   });

  //   if (instances.length === 0) {
  //     return 0;
  //   }

  //   const togglePromises = instances.map((instance) => {
  //     // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
  //     instance.individualHooks = false;
  //     // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
  //     if (instance.deletedAt) {
  //       // eslint-disable-next-line @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-member-access
  //       instance.restore();
  //     } else {
  //       // eslint-disable-next-line @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-member-access
  //       instance.destroy();
  //     }
  //   });

  //   await Promise.all(togglePromises);
  //   return instances.length;
  // }

  async softDelete(options: DestroyOptions<T>): Promise<number> {
    // Fetch including soft-deleted
    const instances = await this.model.findAll({
      ...options,
      paranoid: false,
    });

    if (!instances.length) return 0;

    const togglePromises = instances.map(async (instance) => {
      // @typescript-eslint/no-unsafe-member-access
      await instance.destroy({ individualHooks: true, silent: true });
    });

    await Promise.all(togglePromises);
    return instances.length;
  }

  async toggleParanoid(options: DestroyOptions<T>): Promise<number> {
    // Fetch including soft-deleted
    const instances = await this.model.findAll({
      ...options,
      paranoid: false,
    });

    if (!instances.length) return 0;

    const togglePromises = instances.map(async (instance) => {
      // @typescript-eslint/no-unsafe-member-access
      if (instance.deletedAt) {
        await instance.restore({ individualHooks: true, silent: true });
      } else {
        await instance.destroy({ individualHooks: true, silent: true });
      }
    });

    await Promise.all(togglePromises);
    return instances.length;
  }

  async upsert(
    data: Partial<T>,
    options?: {
      conflictFields?: (keyof T)[];
      updateFields?: (keyof T)[];
      transaction?: Transaction;
    },
  ): Promise<[T, boolean]> {
    // Use Sequelize's built-in upsert if available (v6+)
    return this.model.upsert(data, {
      conflictFields: options?.conflictFields as string[],
      returning: true,
      transaction: options?.transaction,
    }) as Promise<[T, boolean]>;
  }

  async count(options?: FindOptions<T>): Promise<number> {
    return this.model.count(options);
  }

  async getSumOfColumn(
    columnName: string,
    options: FindOptions<T>,
    resultantColumnName = 'total',
  ): Promise<number> {
    const result = await this.model.findOne({
      attributes: [
        [Sequelize.fn('SUM', Sequelize.col(columnName)), resultantColumnName],
      ],
      ...options,
      raw: true,
    });
    return Number(
      (result as unknown as { resultantColumnName: string | number | null })?.[
      resultantColumnName
      ] || 0,
    );
  }

  async updateEntity(
    entity: T,
    fields: Partial<T>,
    saveOptions?: SaveOptions,
  ): Promise<T> {
    entity.set(fields);
    await entity.save(saveOptions); // triggers hooks like @BeforeUpdate
    return entity;
  }

  async updateEntityById(
    id: string,
    fields: Partial<T>,
    options?: { transaction?: Transaction },
  ): Promise<T | null> {
    const entity = await this.findOne({
      where: { [this.getPrimaryKeyField()]: id } as any,
      transaction: options?.transaction,
    });

    if (!entity) {
      return null;
    }

    return await this.updateEntity(entity, fields);
  }

  private getPrimaryKeyField(): string {
    return this.model.primaryKeyAttribute || 'id';
  }
}
