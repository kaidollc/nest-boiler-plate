import { ObjectType, Field, Int } from '@nestjs/graphql';
import { Type } from '@nestjs/common';

/**
 * Creates a generic GraphQL ObjectType for paginated responses.
 * @param classRef The class reference of the entity (e.g., ShippingAddress, Item).
 * @returns A new GraphQL ObjectType.
 */
export function PaginatedResponse<T>(classRef: Type<T>): any {
  @ObjectType({ isAbstract: true })
  class PaginatedResponseClass {
    // The list of items (rows)
    @Field(() => [classRef])
    rows: T[];

    // The total count of items, useful for pagination
    @Field(() => Int, { nullable: true })
    count?: number;
  }
  return PaginatedResponseClass;
}
