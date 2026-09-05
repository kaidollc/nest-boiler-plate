import { registerEnumType } from '@nestjs/graphql';

export enum MfaMethod {
  SMS = 'sms',
  EMAIL = 'email',
  WHATSAPP = 'whatsapp',
}

// Register it for GraphQL usage
registerEnumType(MfaMethod, {
  name: 'MfaMethod',
  description: 'All types of MFA methods',
});
