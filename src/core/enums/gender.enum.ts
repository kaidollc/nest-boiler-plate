import { registerEnumType } from '@nestjs/graphql';

export enum Gender {
  MALE = 'male',
  FEMALE = 'female',
  OTHER = 'other',
}

// Register it for GraphQL usage
registerEnumType(Gender, {
  name: 'Gender',
  description: 'Gender options for employees',
});
