import { registerEnumType } from '@nestjs/graphql';

export enum RecipientNeedUrgencyEnum {
  LOW = 'LOW',
  MEDIUM = 'MEDIUM',
  HIGH = 'HIGH',
}

// Register it for GraphQL usage
registerEnumType(RecipientNeedUrgencyEnum, {
  name: 'RecipientNeedUrgencyEnum',
  description: 'Recipient request urgency',
});
