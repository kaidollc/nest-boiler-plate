import { forwardRef, Module } from '@nestjs/common';
import { DatabaseModule } from '../../database/database.module';
import { ConfigService } from '@nestjs/config';
import {
  RolePermissionBackendService,
  RolePermissionFrontendService,
  RoleService,
  RouteFrontendService,
  UserRoleService,
} from './services';
import { RouteBackendService } from './services/route.backend.service';
import {
  RolePermissionBackendRepository,
  RolePermissionFrontendRepository,
  RoleRepository,
  RouteBackendRepository,
  RouteFrontendRepository,
  UserRoleRepository,
} from './repositories';
import { RolesGuard } from './guards';
import {
  RoleResolver,
  UserResolver,
  RolePermissionFrontendResolver,
  PermissionsForUserRolesItemResolver,
} from './resolvers';
import { UserModule } from '../user/user.module';
import { ReportHookService } from './services/report.hook.service';
import { MobileAppRoutesHookService } from './services/mobile-app-routes.hook.service';

@Module({
  imports: [DatabaseModule, forwardRef(() => UserModule)],
  providers: [
    RolesGuard,
    ConfigService,
    RolePermissionBackendService,
    RolePermissionFrontendService,
    RouteFrontendService,
    RouteBackendService,
    RolePermissionBackendRepository,
    RolePermissionFrontendRepository,
    RouteBackendRepository,
    RouteFrontendRepository,
    RoleResolver,
    RoleService,
    RoleRepository,
    UserResolver,
    UserRoleService,
    UserRoleRepository,
    RolePermissionFrontendResolver,
    PermissionsForUserRolesItemResolver,
    ReportHookService,
    MobileAppRoutesHookService,
  ],
  exports: [
    RolesGuard,
    UserRoleService,
    RolePermissionBackendService,
    RolePermissionFrontendService,
  ],
})
export class AccessControlModule {}
