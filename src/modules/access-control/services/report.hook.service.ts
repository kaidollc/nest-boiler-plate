/* eslint-disable @typescript-eslint/no-require-imports */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
import { Injectable, OnApplicationBootstrap } from '@nestjs/common';
import { RouteFrontendService } from './route-frontend.service';

@Injectable()
export class ReportHookService implements OnApplicationBootstrap {
  constructor(private readonly routeFrontendService: RouteFrontendService) {}
  async onApplicationBootstrap() {
    await this.seedDefaultReportsData();
  }

  async seedDefaultReportsData() {
    const {
      reportsRoutes,
      miscellaneousRoutes,
    } = require('../../../../../tools/database/seeders/frontend.routes');
    await this.routeFrontendService.bulkCreateRoutes(reportsRoutes as any[]);
    await this.routeFrontendService.bulkCreateRoutes(
      miscellaneousRoutes as any[],
    );
  }
}
