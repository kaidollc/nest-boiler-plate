/* eslint-disable @typescript-eslint/no-unused-expressions */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-unsafe-return */
/* eslint-disable @typescript-eslint/no-unsafe-call */
import {
  CreationAttributes,
  Transaction,
  WhereOptions,
  Order,
  Op,
} from 'sequelize';
import { Model } from 'sequelize-typescript';
import { ModelCtor } from 'sequelize-typescript';
import { IParseQuery, Pagination } from '../interfaces/helper.interface';
import { oprioxModels } from '../../database/constants';

export class DbHelper {
  static async replaceChildRelations<
    TModel extends Model<TModel>,
    TAttributes extends object,
    TParentKey extends keyof TAttributes,
  >(
    childModel: { destroy: any; bulkCreate: any },
    parentKey: TParentKey, // camelCase TS property (e.g. "productId")
    parentId: TAttributes[TParentKey],
    items: Partial<TAttributes>[] | undefined,
    transaction: Transaction,
  ) {
    if (items === undefined) return;

    await childModel.destroy({
      where: { [parentKey]: parentId },
      // force: true,
      transaction,
    });

    if (!items || items.length === 0) return;

    const payload = items.map((i) => ({
      ...i,
      [parentKey]: parentId,
    }));

    await childModel.bulkCreate(payload, { transaction });
  }

  /**
   * Sync child records: create, update, delete
   */
  // static async syncChildRelation<T extends Model>(
  //   model: ModelCtor<T>,
  //   parentKey: keyof T, // parent key exists on model
  //   parentId: T[keyof T],
  //   payload: (Partial<CreationAttributes<T>> & { id?: string })[] | undefined,
  //   transaction: Transaction,
  // ): Promise<void> {
  //   if (!payload || payload.length === 0) return;

  //   // fetch existing records
  //   const existing = await model.findAll({
  //     where: { [parentKey]: parentId } as WhereOptions,
  //     transaction,
  //   });

  //   const incomingIds = payload.filter((i) => i.id).map((i) => i.id);
  //   const toCreate = payload.filter((i) => !i.id);
  //   const toUpdate = payload.filter((i) => i.id);
  //   const toDelete = existing.filter((e) => !incomingIds.includes(e.id));

  //   // Create new records
  //   if (toCreate.length) {
  //     await model.bulkCreate(
  //       toCreate.map(
  //         (i) => ({ ...i, [parentKey]: parentId }) as CreationAttributes<T>,
  //       ),
  //       { transaction },
  //     );
  //   }

  //   // Update existing records
  //   for (const item of toUpdate) {
  //     if (!item.id) continue;
  //     await model.update(item as CreationAttributes<T>, {
  //       where: { id: item.id, [parentKey]: parentId } as WhereOptions,
  //       transaction,
  //     });
  //   }

  //   // Delete removed records
  //   if (toDelete.length) {
  //     await model.destroy({
  //       where: {
  //         // eslint-disable-next-line @typescript-eslint/no-unsafe-return
  //         id: toDelete.map((d) => d.id),
  //         [parentKey]: parentId,
  //       } as WhereOptions,
  //       transaction,
  //     });
  //   }
  // }

  /**
   * Sync child records (create/update/delete) for any parent.
   * @param model - Sequelize model for the child table
   * @param parentKey - foreign key in child table pointing to parent
   * @param parentId - value of the parent primary key
   * @param payload - array of child records to sync (must include primary key if updating)
   * @param transaction - Sequelize transaction
   * @param primaryKey - primary key name of child table (default 'id')
   */
  static async syncChildRelation<T extends Model>(
    model: ModelCtor<T>,
    parentKey: keyof T,
    parentId: T[keyof T],
    payload:
      | (Partial<CreationAttributes<T>> & Record<string, any>)[]
      | undefined,
    transaction: Transaction,
    primaryKey: keyof T = 'id' as keyof T, // default to 'id'
  ): Promise<void> {
    if (!payload) return;

    // fetch existing child records
    const existing = await model.findAll({
      logging: true,
      where: { [parentKey]: parentId } as WhereOptions,
      transaction,
    });

    // Determine which records to create, update, delete
    const incomingKeys =
      payload !== undefined
        ? payload
            .filter((i) => i[primaryKey] !== undefined)
            .map((i) => i[primaryKey])
        : [];
    const toCreate = payload?.filter((i) => i[primaryKey] === undefined);
    const toUpdate = payload?.filter((i) => i[primaryKey] !== undefined);
    const toDelete = existing.filter(
      (e) => !incomingKeys.includes(e.get(primaryKey as string) as any),
    );

    // Create new records
    if (toCreate.length) {
      console.log(
        'to Create',
        toCreate.map(
          (i) => ({ ...i, [parentKey]: parentId }) as CreationAttributes<T>,
        ),
      );

      await Promise.all(
        toCreate.map((i) =>
          model.create(
            { ...i, [parentKey]: parentId } as CreationAttributes<T>,
            { transaction },
          ),
        ),
      );
    }

    await Promise.all(
      toUpdate.map(async (item) => {
        const keyValue = item[primaryKey];
        if (keyValue === undefined) return;

        const instance = await model.findOne({
          where: {
            [primaryKey]: keyValue,
            [parentKey]: parentId,
          } as WhereOptions,
          transaction,
        });

        if (!instance) return;

        console.log('to Update', {
          [primaryKey]: keyValue,
          [parentKey]: parentId,
        });

        //tell sequelize to set updatedAt explicitly
        instance.changed('updatedAt', true);
        instance.set(item as Partial<CreationAttributes<T>>);
        await instance.save({ transaction }); // triggers @BeforeUpdate, @AfterUpdate
      }),
    );

    // Delete removed records
    if (toDelete.length) {
      console.log('toDelete', {
        [primaryKey]: toDelete.map((d) => d.get(primaryKey as string)),
        [parentKey]: parentId,
      });

      // await model.destroy({
      //   individualHooks: true,
      //   where: {
      //     [primaryKey]: toDelete.map((d) => d.get(primaryKey as string)),
      //     [parentKey]: parentId,
      //   } as WhereOptions,
      //   transaction,
      // });
      await Promise.all(
        toDelete.map(async (instance) => {
          await instance.destroy({ transaction });
        }),
      );
    }
  }

  static parseQuery(
    params: Pagination,
    modelName?: string,
    isDeletedCheck = false,
    isExport = false,
    prefix = '',
    field = '',
  ): IParseQuery {
    let order: any = params.order;
    console.log('PARAMS IN UTIL SERVICE', params);
    if (params.orderBy) {
      const _orderCols = params.orderBy.split('.');
      order = [
        _orderCols.length > 1
          ? [_orderCols[0], _orderCols[1], params.orderType || 'ASC']
          : [_orderCols[0], params.orderType || 'ASC'],
      ] as unknown as Order;
    }

    const skip = params.skip ? Number(params.skip) : 0;
    const top = params.top ? Number(params.top) : 100000;

    const filter: any = this.parseFilters(params.filter, prefix, field) || {};

    const includes = (params.include || '')
      .split(',')
      .map((x) => x.trim())
      .filter(Boolean);

    const include: any[] = [];

    const hasAttr = (model: any, attr: string) => {
      try {
        return !!model?.getAttributes?.()?.[attr];
      } catch {
        return false;
      }
    };

    // ✅ Root model soft delete: deletedAt IS NULL
    if (isDeletedCheck && modelName) {
      const m = oprioxModels.find((x) => x.name === modelName);

      // m.target is common in sequelize associations, but your shifaModels structure may vary
      const rootModel =
        (m as any)?.target ||
        (m as any)?.model ||
        (m as any)?.sequelizeModel ||
        null;

      if (rootModel && hasAttr(rootModel, 'isDeleted')) {
        filter.isDeleted = 0;
      }
    }

    // ✅ Includes + their soft delete: deletedAt IS NULL
    if (includes.length && modelName) {
      const m = oprioxModels.find((x) => x.name === modelName);
      if (m) {
        for (const included of includes) {
          const relation = m.associations?.[included];
          if (!relation) continue;

          const childWhere: any = {};
          if (isDeletedCheck && hasAttr(relation.target, 'isDeleted')) {
            childWhere.isDeleted = 0;
          }

          include.push({
            model: relation.target,
            as: relation.as,
            required: false,
            // only add where if we actually set something
            ...(Object.keys(childWhere).length ? { where: childWhere } : {}),
            include: [],
          });
        }
      }
    }

    if (isExport) {
      return {
        where: filter,
        order,
        include,
      };
    }

    return {
      where: filter,
      order,
      limit: top,
      offset: skip,
      include,
    };
  }

  private static parseFilters(params: string, prefix = '', field = '') {
    const bracketedParams = this.getBracketedString(params || '');
    const rawParams = (params || '').replace(/ *\([^)]*\) */g, '');
    const filters = (bracketedParams || '').split(',');
    const filters1 = (rawParams || '').split(',').filter((x) => x);
    let filter = this.parseFilterConditions(filters, {}, prefix, field);
    filter = this.parseFilterConditions(filters1, filter, prefix, field);
    return filter;
  }

  private static parseFilterConditions(
    filters: string[],
    filter: any,
    prefix = '',
    field = '',
  ): any {
    if (filters.length) {
      for (let i = 0; i < filters.length; i++) {
        if ((filters[i] || '').includes(' or ')) {
          const type1 = (filters[i] || '').split(' or ');
          const orFilters = [] as any;
          for (const typePart of type1) {
            if (typePart) {
              const parsed = this.parseFilters(typePart as any);
              orFilters.push(parsed);
            }
          }
          return {
            [Op.or]: orFilters.map((x: any) => {
              return x;
            }),
          };
        }
        if (filters[i].includes(' eq ')) {
          const type2 = filters[i].split(' eq ');
          if (type2.length > 1) {
            if (type2[1] !== 'undefined' || type2[1] !== undefined)
              filter[type2[0]] = type2[1];
          }
        }
        if (filters[i].includes(' contains ')) {
          const type3 = filters[i].split(' contains ');
          if (type3.length > 1) {
            if (
              (type3[1] !== 'undefined' || type3[1] !== undefined) &&
              type3[1]
            ) {
              // console.log("field", field)
              if (field === type3[0]) {
                type3[1] = type3[1].replace(prefix, '');
                filter[type3[0]] = {
                  [Op.like]: `%${prefix}${type3[1]}%`,
                };
              } else {
                filter[type3[0]] = {
                  [Op.like]: `%${type3[1]}%`,
                };
              }
              filter[type3[0]];
            }
          }
        }
        if (filters[i].includes(' startsWith ')) {
          const type4 = filters[i].split(' startsWith ');
          if (type4.length > 1) {
            if (
              (type4[1] !== 'undefined' || type4[1] !== undefined) &&
              type4[1]
            ) {
              filter[type4[0]] = {
                [Op.like]: `${type4[1]}%`,
              };
              filter[type4[0]];
            }
          }
        }
        if (filters[i].includes(' gt ')) {
          const type5 = filters[i].split(' gt ');
          if (type5.length > 1) {
            type5[1].split('&')[1];
            if (type5[1] !== 'undefined' || type5[1] !== undefined) {
              filter[type5[0]] = {
                [Op.gt]: `${type5[1]}`,
              };
              filter[type5[0]];
            }
          }
        }
        if (filters[i].includes(' in ')) {
          const type6 = filters[i].split(' in ');
          if (type6.length > 1) {
            if (type6[1] !== 'undefined' || type6[1] !== undefined) {
              filter[type6[0]] = {
                [Op.in]: type6[1].split('->'),
              };
              filter[type6[0]];
            }
          }
        }
        if (filters[i].includes(' lt ')) {
          const type7 = filters[i].split(' lt ');

          if (type7.length > 1) {
            type7[1].split('&')[0];
            if (type7[1] !== 'undefined' || type7[1] !== undefined) {
              filter[type7[0]] = {
                [Op.lt]: `${type7[1]}`,
              };
              filter[type7[0]];
            }
          }
        }
        if (filters[i].includes(' between ')) {
          const type8 = filters[i].split(' between ');
          if (type8.length > 1) {
            const min = type8[1].split(' and ')[0];
            const max = type8[1].split(' and ')[1];
            if (type8[1] !== 'undefined' || type8[1] !== undefined) {
              filter[type8[0]] = {
                [Op.between]: [min, max],
              };
              filter[type8[0]];
            }
          }
        }
      }
    }
    return filter;
  }

  private static getBracketedString(str: string) {
    const matches = str.match(/\((.*?)\)/);
    return matches?.[1] || '';
  }
}
