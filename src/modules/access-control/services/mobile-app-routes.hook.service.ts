/* eslint-disable @typescript-eslint/no-require-imports */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
import { Injectable, OnApplicationBootstrap } from '@nestjs/common';
import { RouteFrontendService } from './route-frontend.service';
import { RouteBackendService } from './route.backend.service';

@Injectable()
export class MobileAppRoutesHookService implements OnApplicationBootstrap {
  constructor(
    private readonly routeFrontendService: RouteFrontendService,
    private readonly routeBackendService: RouteBackendService,
  ) {}

  async onApplicationBootstrap() {
    await this.seedWebFrontendRoutes();
    await this.seedMobileAppBackendRoutes();
  }

  /**
   * Seeds web frontend routes into the database
   * This includes all GraphQL operations used by the Flutter mobile app:
   * - Authentication operations
   * - Package management
   * - Item operations
   * - Shipping addresses
   * - Orders
   * - Donations (Admin, Donor, Recipient views)
   * - Recipient needs
   * - User profile
   * - Notifications
   */
  async seedWebFrontendRoutes() {
    const {
      mobileAppRoutes,
    } = require('../../../../../tools/database/seeders/frontend.routes');
    await this.routeFrontendService.bulkCreateRoutes(mobileAppRoutes as any[]);
  }

  /**
   * Seeds mobile app backend routes into the database
   * Includes all backend API operations with role-based access control
   * Automatically assigns permissions to specified roles in metadata
   */
  async seedMobileAppBackendRoutes() {
    const {
      mobileAppBackendRoutes,
    } = require('../../../../../tools/database/seeders/backend.routes');
    await this.routeBackendService.bulkCreateBackendRoutes(
      mobileAppBackendRoutes as any[],
    );
    await this.routeBackendService.assignPermissionsForMobileApp(
      mobileAppBackendRoutes as any[],
    );
  }
}
