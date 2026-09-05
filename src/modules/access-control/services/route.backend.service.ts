/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
import { Injectable, Logger } from '@nestjs/common';
import { RouteBackendRepository } from '../repositories/route-backend.repository';
import { RouteBackend } from '../../../database/models';
import { QueryTypes } from 'sequelize';

@Injectable()
export class RouteBackendService {
  private isSeeding = false;

  constructor(private readonly routeBackendRepo: RouteBackendRepository) {}

  async findById(id: number): Promise<RouteBackend | null> {
    const routes = await this.routeBackendRepo.findByIds([id]);
    return routes[0] ?? null;
  }

  async findByIds(ids: number[]): Promise<RouteBackend[]> {
    return this.routeBackendRepo.findByIds(ids);
  }

  async findAll(): Promise<RouteBackend[]> {
    return this.routeBackendRepo.findAll();
  }

  async bulkCreateBackendRoutes(routes: any[]) {
    const newRoutes: boolean[] = [];

    for (const route of routes) {
      // Upsert: insert if not exists, update if exists
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      const [_routeRecord, isNew] = await this.routeBackendRepo.upsert(
        {
          id: route.id,
          path: route.path,
          label: route.label,
          metadata: route.metadata,
          createdAt: route.createdAt || new Date(),
        },
        {
          conflictFields: ['id', 'path'],
        },
      );

      newRoutes.push(isNew);
    }

    Logger.debug(
      `Inserted ${newRoutes.filter(Boolean).length}. Updated ${newRoutes.filter((v): boolean => !v).length} backend routes into the database...`,
      'RouteBackendService',
    );
  }

  async assignPermissionsForMobileApp(routes: any[]) {
    if (this.isSeeding) {
      return;
    }

    this.isSeeding = true;

    try {
      const roleIds = new Set<number>();
      for (const route of routes) {
        if (route.metadata?.roles && Array.isArray(route.metadata.roles)) {
          (route.metadata.roles as any[]).forEach((roleId: number) => {
            roleIds.add(roleId);
          });
        }
      }

      if (roleIds.size === 0) {
        Logger.warn('No roles found in route metadata', 'RouteBackendService');
        return;
      }

      for (const route of routes) {
        const rolesForThisRoute: number[] = route.metadata?.roles || [];

        if (rolesForThisRoute.length === 0) {
          continue;
        }

        const roleSelects = rolesForThisRoute
          .map((rid: number) => `SELECT ${rid} AS role_id`)
          .join(' UNION ALL ');

        await this.routeBackendRepo.routeBackendModel.sequelize!.query(
          `
            INSERT IGNORE INTO role_permission_backend (role_id, route_backend_id, permission, createdAt)
            SELECT r.role_id, rb.id, 16, NOW()
            FROM route_backend rb
            CROSS JOIN (${roleSelects}) r
            WHERE rb.id = ${route.id}
          `,
          {
            type: QueryTypes.INSERT,
          },
        );
      }

      Logger.debug(
        `Assigned permissions for ${routes.length} backend routes to roles`,
        'RouteBackendService',
      );
    } finally {
      this.isSeeding = false;
    }
  }
}
