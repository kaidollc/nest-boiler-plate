import { registerEnumType } from '@nestjs/graphql';

export enum DonationItemAssignmentStatusEnum {
  ASSIGNED = 'ASSIGNED',
  PICKED_UP = 'PICKED_UP',
  FAILED_PICKUP = 'FAILED_PICKUP',
  CANCELLED = 'CANCELLED',
}
// Register it for GraphQL usage
registerEnumType(DonationItemAssignmentStatusEnum, {
  name: 'DonationItemAssignmentStatusEnum',
  description: 'Statuses options for donation item assignment',
});
