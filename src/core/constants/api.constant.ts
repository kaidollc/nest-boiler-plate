import { UserStatusEnum } from '../enums';

export class ApiConstant {
  static commonSettings = {
    /**When user registers itself, its default status should be set here. */
    selfRegisterStatus: UserStatusEnum.active,
    saasadminRole: 1,
    adminRole: 2,
    sastaBazarRole: 3,
    donorRole: 4,
    doneeRole: 5,
    /**Roles that should not allow edits or deletes */
    defaultRolesNotEditable: [1, 2], // saasadmin, admin
    // role 3,4,5 are for mobile app users, hence no RBAC is needed for them
    defaultRolesForMobileApp: [3, 4, 5], // SastaBazar, Donor, Donee
    reservedRoleNames: ['saasadmin', 'admin', 'SastaBazar', 'Donor', 'Donee'],
  };
}
