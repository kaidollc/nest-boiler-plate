import {
  User,
  Role,
  UserRole,
  RouteFrontend,
  RouteBackend,
  RolePermissionFrontend,
  RolePermissionBackend,
  UserProfile,
  OtpToken,
  Unit,
  FcmToken,
  Notification,
  City,
  State,
  Country,
  Location,
} from './models';

import {
  USER,
  ROLE,
  USERROLE,
  ROUTEFRONTEND,
  ROUTEBACKEND,
  ROLEPERMISSIONBACKEND,
  ROLEPERMISSIONFRONTEND,
  USERPROFILE,
  OTPTOKEN,
  UNIT,
  FCMTOKEN,
  NOTIFICATION,
  CITY,
  STATE,
  COUNTRY,
  LOCATION,
} from './constants';

export const ModelProviders = [
  {
    provide: USER,
    useValue: User,
  },
  {
    provide: ROLE,
    useValue: Role,
  },
  {
    provide: USERROLE,
    useValue: UserRole,
  },
  {
    provide: ROUTEFRONTEND,
    useValue: RouteFrontend,
  },
  {
    provide: ROUTEBACKEND,
    useValue: RouteBackend,
  },
  {
    provide: ROLEPERMISSIONFRONTEND,
    useValue: RolePermissionFrontend,
  },
  {
    provide: ROLEPERMISSIONBACKEND,
    useValue: RolePermissionBackend,
  },
  {
    provide: USERPROFILE,
    useValue: UserProfile,
  },
  {
    provide: OTPTOKEN,
    useValue: OtpToken,
  },
  {
    provide: UNIT,
    useValue: Unit,
  },
  {
    provide: FCMTOKEN,
    useValue: FcmToken,
  },
  {
    provide: NOTIFICATION,
    useValue: Notification,
  },
  {
    provide: CITY,
    useValue: City,
  },
  {
    provide: STATE,
    useValue: State,
  },
  {
    provide: COUNTRY,
    useValue: Country,
  },
  {
    provide: LOCATION,
    useValue: Location,
  },
];
