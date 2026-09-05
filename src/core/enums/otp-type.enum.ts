import { registerEnumType } from '@nestjs/graphql';

export enum OtpTypeEnum {
  EMAIL = 'email',
  PHONE = 'phone',
}

// Register it for GraphQL usage
registerEnumType(OtpTypeEnum, {
  name: 'OtpTypeEnum',
  description: 'Ways to obtain/verify otp',
});
