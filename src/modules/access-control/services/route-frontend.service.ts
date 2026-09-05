/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
import { Injectable, Logger } from '@nestjs/common';
import { RouteFrontendRepository } from '../repositories/route-frontend.repository';
import { RouteFrontend } from '../../../database/models';
import { QueryTypes } from 'sequelize';

@Injectable()
export class RouteFrontendService {
  private isSeeding = false;

  constructor(private readonly routeFrontendRepo: RouteFrontendRepository) {}

  async findById(id: number): Promise<RouteFrontend | null> {
    const routes = await this.routeFrontendRepo.findByIds([id]);
    return routes[0] ?? null;
  }

  async findByIds(ids: number[]): Promise<RouteFrontend[]> {
    return this.routeFrontendRepo.findByIds(ids);
  }

  async findAll(): Promise<RouteFrontend[]> {
    return this.routeFrontendRepo.findAll();
  }

  async bulkCreateRoutes(routes: any[]) {
    if (this.isSeeding) {
      return;
    }

    this.isSeeding = true;

    try {
      const newRoutes: boolean[] = [];

      for (const route of routes) {
        // Upsert: insert if not exists, update if exists
        // eslint-disable-next-line @typescript-eslint/no-unused-vars
        const [_routeRecord, isNew] = await this.routeFrontendRepo.upsert(
          {
            id: route.id,
            path: route.path,
            label: route.label,
            module: route.module,
            action: route.action,
            metadata: route.metadata,
            createdAt: route.createdAt || new Date(),
          },
          {
            conflictFields: ['id', 'path'],
          },
        );

        newRoutes.push(isNew);
      }

      const roleIds = [1, 2];
      const roleSelects = roleIds
        .map((rid) => `SELECT ${rid} AS role_id`)
        .join(' UNION ALL ');

      await this.routeFrontendRepo.routeFrontendModel.sequelize!.query(
        `
          INSERT IGNORE INTO role_permission_frontend (role_id, route_frontend_id, permission, createdAt)
          SELECT r.role_id, rf.id, 16, NOW()
          FROM route_frontend rf
          CROSS JOIN (${roleSelects}) r
        `,
        {
          type: QueryTypes.INSERT,
        },
      );

      Logger.debug(
        `Inserted missing role-route mappings for roles ${roleIds.join(', ')}`,
        'RouteFrontendService',
      );
      Logger.debug(
        `Inserted ${newRoutes.filter(Boolean).length}. Updated ${newRoutes.filter((v): boolean => !v).length} routes into the database...`,
        'RouteFrontendService',
      );
    } finally {
      this.isSeeding = false;
    }
  }
}
