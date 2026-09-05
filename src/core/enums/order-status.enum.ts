import { registerEnumType } from '@nestjs/graphql';

export enum OrderStatusEnum {
  Assigned = 'assigned',
  UnAssigned = 'unassigned',
  Delivered = 'delivered',
  Cancelled = 'cancelled',
}

// Register it for GraphQL usage
registerEnumType(OrderStatusEnum, {
  name: 'OrderStatusEnum',
  description: 'Rider status/Order current status',
});
