import { Field, ObjectType } from '@nestjs/graphql';
import { MfaMethod } from '../../../core/enums';

/**
 * Represents the verification status of each MFA method.
 * Keys are MfaMethod enums, values are boolean.
 */
export type MfaVerificationStatus = {
  [K in MfaMethod]?: boolean; // Make properties optional for flexibility
};

export type MfaLastUsed = {
  [K in MfaMethod]?: Date | null; // Make properties optional for flexibility
};
/**
 * The main interface for the entire mfa_methods JSON object.
 */
@ObjectType()
export class MfaMethodsAttributes {
  @Field(() => [MfaMethod], { nullable: 'itemsAndList' })
  enabled_methods: MfaMethod[];

  @Field(() => MfaMethod, { nullable: true })
  preferred_method: MfaMethod;

  @Field(() => Object, { nullable: true })
  verification_status: MfaVerificationStatus;

  @Field(() => Object, { nullable: true })
  last_used: MfaLastUsed;
}
