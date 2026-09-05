import { ExtractJwt, Strategy } from 'passport-jwt';
import { PassportStrategy } from '@nestjs/passport';
import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { IToken, ITokenWithHelpers } from '../../../core/interfaces';
import { ApiConstant } from 'src/core/constants';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy, 'user') {
  constructor(private configService: ConfigService) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: configService.get<string>('JWT_SECRET') || '',
    });
  }

  validate(payload: IToken): ITokenWithHelpers {
    // purpose is only for reset password.
    if (payload.purpose?.length) throw new Error('Bad request');
    return {
      ...payload,
      isSaasAdmin: () =>
        payload.roleIds.some((r) =>
          [ApiConstant.commonSettings.saasadminRole].includes(r),
        ),
      isAdminOrSaasAdmin: () =>
        payload.roleIds.some((r) =>
          [
            ApiConstant.commonSettings.saasadminRole,
            ApiConstant.commonSettings.adminRole,
          ].includes(r),
        ),
      isMobileUser: () =>
        payload.roleIds.some((r) =>
          [
            ApiConstant.commonSettings.sastaBazarRole, // 3
            ApiConstant.commonSettings.donorRole, // 4
            ApiConstant.commonSettings.doneeRole, // 5
          ].includes(r),
        ),
      // isRecipient: () =>
      //   payload.roleIds.every((roleId) =>
      //     [ApiConstant.commonSettings.sastaBazarRole].includes(roleId),
      //   ),
      // hasSastaBazarRole: () =>
      //   payload.roleIds.some((roleId) =>
      //     [ApiConstant.commonSettings.sastaBazarRole].includes(roleId),
      //   ),
      // isDonor: () =>
      //   payload.roleIds.every((roleId) =>
      //     [ApiConstant.commonSettings.donorRole].includes(roleId),
      //   ),
      // isDonee: () =>
      //   payload.roleIds.every((roleId) =>
      //     [ApiConstant.commonSettings.doneeRole].includes(roleId),
      //   ),
      // isRecipientOrDonorOrDonee: () =>
      //   payload.roleIds.some((r) =>
      //     [
      //       ApiConstant.commonSettings.sastaBazarRole,
      //       ApiConstant.commonSettings.donorRole,
      //       ApiConstant.commonSettings.doneeRole,
      //     ].includes(r),
      //   ),
      isStaffUser: () =>
        //role id not in all above
        payload.roleIds?.length > 0 &&
        !payload.roleIds.some((r) =>
          [
            ApiConstant.commonSettings.saasadminRole,
            ApiConstant.commonSettings.adminRole,
            ApiConstant.commonSettings.sastaBazarRole,
            ApiConstant.commonSettings.donorRole,
            ApiConstant.commonSettings.doneeRole,
          ].includes(r),
        ),
    };
  }
}
