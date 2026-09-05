import { registerEnumType } from '@nestjs/graphql';

export enum UserCreatedByEnum {
  user = 'user',
  self = 'self',
  seed = 'seed',
}

// Register it for GraphQL usage
registerEnumType(UserCreatedByEnum, {
  name: 'UserCreatedByEnum',
  description: 'User created by which type',
});
