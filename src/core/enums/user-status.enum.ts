import { registerEnumType } from '@nestjs/graphql';

export enum UserStatusEnum {
  active = 'active',
  disabled = 'disabled',
  pending = 'pending',
  passwordReset = 'passwordReset',
}

// Register it for GraphQL usage
registerEnumType(UserStatusEnum, {
  name: 'UserStatusEnum',
  description: 'Options for user status',
});
