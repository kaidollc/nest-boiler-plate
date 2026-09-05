import { forwardRef, Module } from '@nestjs/common';
import { PassportModule } from '@nestjs/passport';
import { DatabaseModule } from '../../database/database.module';
import { ConfigService } from '@nestjs/config';
import { UserProfileService, UserService } from '../user/services';
import {
  // RecipientRepository,
  UserProfileRepository,
  UserRepository,
} from '../user/repositories';
import {
  // EmployeeUserRelationsResolver,
  // UserRelationsResolver,
  RecipientResolver,
  UserResolver,
} from './resolvers';
// import { RecipientService } from './services/recipient.service';
import { RolesGuard } from '../access-control/guards';
import { RolePermissionBackendService } from '../access-control/services';
import {
  RolePermissionBackendRepository,
  RouteBackendRepository,
} from '../access-control/repositories';
import {
  AuthenticatedUserResponseDtoResolver,
  UserForAdminResolver,
  UserRelationsResolver,
} from './resolvers/user-relations.resolver';
import { AuthModule } from '../auth/auth.module';
import { AccessControlModule } from '../access-control/access-control.module';
import { FtpService } from '../common/services';
import { LocationModule } from '../location/location.module';

@Module({
  imports: [
    DatabaseModule,
    PassportModule,
    forwardRef(() => AccessControlModule),
    forwardRef(() => AuthModule),
    LocationModule,
  ],
  providers: [
    UserService,
    ConfigService,
    UserRepository,
    // EmployeeUserRelationsResolver,
    // UserRelationsResolver,
    // RecipientRepository,
    // RecipientService,
    RecipientResolver,
    RolesGuard,
    RolePermissionBackendService,
    RolePermissionBackendRepository,
    RouteBackendRepository,
    UserRelationsResolver,
    UserProfileService,
    UserProfileRepository,
    AuthenticatedUserResponseDtoResolver,
    UserForAdminResolver,
    UserResolver,
    FtpService,
  ],
  exports: [UserService],
})
export class UserModule {}
