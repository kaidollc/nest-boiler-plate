import { registerEnumType } from '@nestjs/graphql';

export enum DonationItemAvailabilityStatusEnum {
  Available = 'available',
  Taken = 'taken',
}

// Register it for GraphQL usage
registerEnumType(DonationItemAvailabilityStatusEnum, {
  name: 'DonationItemAvailabilityStatusEnum',
  description: 'Statuses options for donation item',
});
