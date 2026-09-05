/* eslint-disable @typescript-eslint/no-unsafe-assignment */
import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { GqlExecutionContext } from '@nestjs/graphql';
import {
  RolePermissionBackendService,
  RolePermissionFrontendService,
} from '../services';
import { ApiConstant, IToken } from 'src/core';

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly rolePermissionBackendService: RolePermissionBackendService,
    private readonly rolePermissionFrontendService: RolePermissionFrontendService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const action = this.reflector.get<string>(
      'routeMetadata',
      context.getHandler(),
    );
    if (!action) return true;

    // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
    const request: Request =
      // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
      GqlExecutionContext.create(context).getContext().req;

    // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-member-access
    const user: IToken = (request as any).user;
    if (!user) return false;

    // Admin bypass (1, 2)
    if (
      user.roleIds.some((roleId) =>
        ApiConstant.commonSettings.defaultRolesNotEditable.includes(roleId),
      )
    ) {
      return true;
    }

    // Mobile app roles (3, 4, 5): check role_permission_backend
    const hasMobileRole = user.roleIds.some((roleId) =>
      ApiConstant.commonSettings.defaultRolesForMobileApp.includes(roleId),
    );
    if (hasMobileRole) {
      const route =
        await this.rolePermissionBackendService.findRouteBackendByPath(
          action,
          user.roleIds,
        );
      return !!route;
    }
    // Admin/frontend: check from frontend table (x-path, allowedApis)
    const frontendRoute = (request.headers['x-path'] as string) ?? '';
    let normalizedRoute = frontendRoute.replace(/^\/+/, '');
    if (normalizedRoute.startsWith('invoice-slip/')) {
      //update it to sale (from where this slip print is triggered.)
      normalizedRoute = 'sale';
    }
    // normalizedRoute = 'sale';
    const frontend =
      await this.rolePermissionFrontendService.findRouteFrontendByPath(
        normalizedRoute,
        user.roleIds,
        false,
      );
    const parsedMetadata =
      typeof frontend?.metadata === 'string'
        ? JSON.parse(frontend.metadata)
        : frontend?.metadata;

    const allowedApis =
      ((parsedMetadata ?? {})['allowedApis'] as string[]) ?? [];
    return allowedApis.some(
      (api) => api.toLowerCase() === action.toLowerCase(),
    );
  }
}
