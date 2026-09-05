import { registerEnumType } from '@nestjs/graphql';

export enum RecipientNeedStatusEnum {
  PENDING = 'PENDING',
  FULFILLED = 'FULFILLED',
  CANCELLED = 'CANCELLED',
}

// Register it for GraphQL usage
registerEnumType(RecipientNeedStatusEnum, {
  name: 'RecipientNeedStatusEnum',
  description: 'Status of a requested item',
});
