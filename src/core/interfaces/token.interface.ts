export interface IToken {
  username?: string;
  userId: number;
  roleIds: number[];
  purpose?: string;
}

export interface ITokenWithHelpers extends IToken {
  isSaasAdmin(): boolean;
  isAdminOrSaasAdmin(): boolean;
  // isRecipient(): boolean;
  // isDonor(): boolean;
  // isDonee(): boolean;
  // isRecipientOrDonorOrDonee(): boolean;
  // hasSastaBazarRole(): boolean;
  isMobileUser(): boolean;
  isStaffUser(): boolean;
}
