import { Controller, Get } from '@nestjs/common';
import { AppService } from './app.service';
import { Query, Resolver } from '@nestjs/graphql';

@Controller()
export class AppController {
  constructor(private readonly appService: AppService) {}

  @Get()
  getHello(): string {
    return this.appService.getHello();
  }
}

@Resolver()
export class AppResolver {
  @Query(() => Date)
  // @UseGuards(JwtAuthGuard)
  root() {
    return new Date();
  }
}
