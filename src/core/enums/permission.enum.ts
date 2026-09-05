import { registerEnumType } from '@nestjs/graphql';

export enum PermissionEnum {
  READ = 1, // 2^0
  CREATE = 2, // 2^1
  UPDATE = 4, // 2^2
  DELETE = 8, // 2^3
  ADMIN = 16, // 2^4 (for admin/special permissions)
}

// Register it for GraphQL usage
registerEnumType(PermissionEnum, {
  name: 'PermissionEnum',
  description: 'All possible permissions',
});
