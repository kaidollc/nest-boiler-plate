/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
import {
  Model,
  Column,
  DataType,
  BeforeCreate,
  BeforeUpdate,
  BeforeDestroy,
  BeforeRestore,
  BeforeBulkCreate,
  BeforeUpsert,
  // BeforeBulkDestroy,
  // BeforeUpsert,
} from 'sequelize-typescript';
import { Field, Int, ObjectType } from '@nestjs/graphql';
import { RequestContextService } from '../../core/interceptors';
import { Logger } from '@nestjs/common/services/logger.service';

// Define the common audit attributes interface
export interface IBaseAttributes {
  createdAt?: Date;
  updatedAt?: Date | null;
  deletedAt?: Date | null;
  createdBy?: number | null;
  updatedBy?: number | null;
  deletedBy?: number | null;
}
@ObjectType({ isAbstract: true }) // Mark as abstract for GraphQL schema generation
export abstract class BaseModel<
  T extends BaseModel<T, U>,
  U extends IBaseAttributes,
>
  extends Model<T, U>
  implements IBaseAttributes
{
  // These are handled automatically by Sequelize if `timestamps: true` and `paranoid: true`
  // You still declare them for TypeScript and add GraphQL fields if you want to expose them.
  @Field(() => Date, { nullable: true })
  declare createdAt?: Date;

  @Field(() => Date, { nullable: true })
  declare updatedAt?: Date | null;

  @Field(() => Date, { nullable: true })
  declare deletedAt?: Date | null; // Only if `paranoid: true` in @Table

  @Field(() => Int, { nullable: true })
  @Column({ type: DataType.INTEGER })
  declare createdBy?: number | null;

  @Field(() => Int, { nullable: true })
  @Column({ type: DataType.INTEGER, defaultValue: null })
  declare updatedBy?: number | null;

  @Field(() => Int, { nullable: true })
  @Column({ type: DataType.INTEGER })
  declare deletedBy: number | null;

  // --- Sequelize Hooks ---
  // These hooks will apply to ALL models that extend BaseModel
  @BeforeCreate
  static addCreatedBy<T extends BaseModel<T, U>, U extends IBaseAttributes>(
    instance: T,
  ) {
    const userId = RequestContextService.getUserId();
    const tableName = (instance.constructor as any).tableName;
    Logger.log(`Before create on table: ${tableName}, userId: ${userId}`);
    if (userId) {
      instance.createdBy = userId;
    }
    instance.updatedAt = null;
  }

  @BeforeUpdate
  static addUpdatedBy<T extends BaseModel<T, U>, U extends IBaseAttributes>(
    instance: T,
  ) {
    const userId = RequestContextService.getUserId();
    const tableName = (instance.constructor as any).tableName;
    Logger.log(`Before update on table: ${tableName}, userId: ${userId}`);
    if (userId) {
      instance.updatedBy = userId;
    }
    //updatedAt is handled by timestamp
  }

  @BeforeDestroy // This hook is called before a record is *soft-deleted* if paranoid: true
  static addDeletedBy<T extends BaseModel<T, U>, U extends IBaseAttributes>(
    instance: T,
  ) {
    const userId = RequestContextService.getUserId();
    const tableName = (instance.constructor as any).tableName;
    Logger.log(`Before destroy on table: ${tableName}, userId: ${userId}`);
    if (userId) {
      instance.deletedBy = userId;
    }
    //deletedAt is handled by paranoid
  }

  // @BeforeBulkDestroy
  // static addDeletedByForBulk<
  //   T extends BaseModel<T, U>,
  //   U extends IBaseAttributes,
  // >(options: any) {
  //   const userId = RequestContextService.getUserId();
  //   console.log('before bulkDestroy', userId);
  //   console.log('bulk destroy options', options);

  //   if (userId) {
  //     options.individualHooks = true; // Ensure hooks run for each record
  //     if (!options.attributes) {
  //       options.attributes = {};
  //     }
  //     options.attributes.deletedBy = userId;
  //   }

  //   // instances.forEach((instance) => {
  //   //   if (userId) {
  //   //     instance.deletedBy = userId;
  //   //     instance.updatedBy = userId;
  //   //   }
  //   //   instance.updatedAt = new Date();
  //   // });
  // }

  @BeforeRestore
  static addRestoredBy<T extends BaseModel<T, U>, U extends IBaseAttributes>(
    instance: T,
  ) {
    const userId = RequestContextService.getUserId();
    console.log('before restore', userId);
    if (userId) {
      instance.updatedBy = userId;
    }
    instance.deletedBy = null;
    //updatedAt, deletedAt is handled by paranoid
  }

  @BeforeBulkCreate
  static addCreatedByForBulk<
    T extends BaseModel<T, U>,
    U extends IBaseAttributes,
  >(instances: T[]) {
    const userId = RequestContextService.getUserId();
    Logger.log('before bulk create', instances.length, userId);
    instances.forEach((instance) => {
      instance.updatedAt = null;
      if (userId) {
        instance.createdBy = userId;
      }
    });
  }

  // @BeforeUpsert
  // static handleUpsert<T extends BaseModel<T, U>, U extends IBaseAttributes>(
  //   instance: T,
  //   a,
  // ) {
  //   // console.log('ins', instance, a.instance.isNewRecord);

  //   const userId = RequestContextService.getUserId();
  //   console.log('upsert', userId);
  //   // if (userId) {
  //   //   instance.updatedBy = userId;
  //   // }
  //   //updatedAt is handled by timestamp
  // }
  @BeforeUpsert
  static handleUpsert<T extends BaseModel<T, U>, U extends IBaseAttributes>(
    attributes: U,
    // _options: any,
  ) {
    const userId = RequestContextService.getUserId();
    Logger.log('BeforeUpsert user:', userId);

    if (userId) {
      // If it's a create scenario
      if (!attributes['id']) {
        console.log('create ');

        attributes.createdBy = userId;
      }

      // If it's an update scenario
      attributes.updatedBy = userId;
    }
    console.log('BeforeUpsert options:', attributes);
  }
}
