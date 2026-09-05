// /* eslint-disable @typescript-eslint/no-unsafe-argument */
// /* eslint-disable @typescript-eslint/no-unsafe-member-access */
// /* eslint-disable @typescript-eslint/no-unsafe-call */
// import { BelongsTo, ForeignKey } from 'sequelize-typescript';
// import { Field } from '@nestjs/graphql';
// import { User, UserProfile } from '../../database/models'; // Adjust to your structure

// /**
//  * Class decorator to apply audit relationships (createdBy, updatedBy, deletedBy)
//  */
// // export function WithAuditDecorators(
// //   includeDeleted: boolean = true,
// // ): ClassDecorator {
// //   // eslint-disable-next-line @typescript-eslint/no-unsafe-function-type
// //   return function (target: Function) {
// //     const auditFields = ['createdBy', 'updatedBy'];
// //     if (includeDeleted) {
// //       auditFields.push('deletedBy');
// //     }

// //     for (const field of auditFields) {
// //       const relationField = field[0].toUpperCase() + field.slice(1) + 'User'; // e.g. CreatedByUser
// //       const getterName = 'get' + relationField; // e.g. "getCreatedByUser"

// //       // Apply @ForeignKey(() => User) to the field itself (i.e. createdBy)
// //       ForeignKey(() => User)(target.prototype, field);

// //       // Apply @BelongsTo and GraphQL @Field to the relation property (i.e. CreatedByUser)
// //       BelongsTo(() => User, {
// //         foreignKey: field,
// //         as: relationField,
// //       })(target.prototype, relationField);
// //       // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
// //       Field(() => User, { nullable: true })(target.prototype, relationField);

// //       // ---------- Generate getter method dynamically ----------
// //       Object.defineProperty(target.prototype, getterName, {
// //         value: function () {
// //           // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
// //           return this.$get(relationField) as Promise<
// //             User & { Profile?: UserProfile }
// //           >;
// //         },
// //         writable: false,
// //       });
// //     }
// //   };
// // }

// export function WithAuditDecorators(
//   includeDeleted: boolean = true,
// ): ClassDecorator {
//   return function (target: any) {
//     const mappings = [
//       { field: 'createdBy', as: 'CreatedByUser', getter: 'getCreatedByUser' },
//       { field: 'updatedBy', as: 'UpdatedByUser', getter: 'getUpdatedByUser' },
//     ];

//     if (includeDeleted) {
//       mappings.push({
//         field: 'deletedBy',
//         as: 'DeletedByUser',
//         getter: 'getDeletedByUser',
//       });
//     }

//     for (const { field, as, getter } of mappings) {
//       // FK
//       ForeignKey(() => User)(target.prototype, field);

//       // Relation
//       BelongsTo(() => User, { foreignKey: field, as })(target.prototype, as);

//       // GraphQL
//       Field(() => User, { nullable: true })(target.prototype, as);

//       // Getter (runtime)
//       target.prototype[getter] = function () {
//         return this.$get(as) as Promise<User & { Profile?: UserProfile }>;
//       };
//     }
//   };
// }

/* eslint-disable @typescript-eslint/no-unsafe-call */
import { BelongsTo, ForeignKey } from 'sequelize-typescript';
import { User } from '../../database/models'; // Adjust to your structure

/**
 * Class decorator to apply audit relationships (createdBy, updatedBy, deletedBy)
 */
export function WithAuditDecorators(
  includeDeleted: boolean = true,
): ClassDecorator {
  // eslint-disable-next-line @typescript-eslint/no-unsafe-function-type
  return function (target: Function) {
    const auditFields = ['createdBy', 'updatedBy'];
    if (includeDeleted) {
      auditFields.push('deletedBy');
    }

    for (const field of auditFields) {
      const relationField = field[0].toUpperCase() + field.slice(1) + 'User'; // e.g. CreatedByUser

      // Apply @ForeignKey(() => User) to the field itself (i.e. createdBy)
      ForeignKey(() => User)(target.prototype, field);

      // Apply @BelongsTo and GraphQL @Field to the relation property (i.e. CreatedByUser)
      BelongsTo(() => User, field)(target.prototype, relationField);
      // Field(() => User, { nullable: true })(target.prototype, relationField);
    }
  };
}
