import { registerEnumType } from '@nestjs/graphql';

export enum BloodGroup {
  A_POSITIVE = 'A+',
  A_NEGATIVE = 'A-',
  B_POSITIVE = 'B+',
  B_NEGATIVE = 'B-',
  AB_POSITIVE = 'AB+',
  AB_NEGATIVE = 'AB-',
  O_POSITIVE = 'O+',
  O_NEGATIVE = 'O-',
  UNKNOWN = 'unknown',
}

// Register it for GraphQL usage
registerEnumType(BloodGroup, {
  name: 'BloodGroup',
  description: 'BloodGroup options for employees',
});
