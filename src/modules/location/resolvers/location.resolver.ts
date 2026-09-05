import { Resolver, Query, Mutation, Args, Int, Context } from '@nestjs/graphql';
import { LocationService } from '../services';
import { LocationResponse } from '../dtos';
import { SetMetadata, UseGuards } from '@nestjs/common';
import { BasePaginationRequest } from 'src/modules/gql/base/dto';
import { CreateLocationRequestDto } from 'src/modules/location/dtos/index';
import { Location } from 'src/database/models/Location';
import { UpdateLocationRequestDto } from '../dtos/update-location.request.dto';
import { JwtAuthGuard } from 'src/modules/auth/guards';
import { RolesGuard } from 'src/modules/access-control/guards';

import { CurrentUser, ITokenWithHelpers } from 'src/core';

@UseGuards(JwtAuthGuard, RolesGuard)
@Resolver(() => Location)
export class LocationResolver {
  constructor(private readonly locationService: LocationService) {}

  @SetMetadata('routeMetadata', 'createLocation')
  @Mutation(() => Location)
  createLocation(
    @Args('createLocationRequest') locationRequest: CreateLocationRequestDto,
  ) {
    return this.locationService.createLocation(locationRequest);
  }

  @SetMetadata('routeMetadata', 'locations')
  @Query(() => LocationResponse, { name: 'locations', nullable: true })
  async findAll(
    @Context()
    ctx: { req: { headers: Record<string, string | string[] | undefined> } },
    @CurrentUser() currentUser: ITokenWithHelpers,
    @Args('pagination', {
      type: () => BasePaginationRequest,
      nullable: true,
      defaultValue: new BasePaginationRequest(0, 10, 'createdAt', 'ASC'),
    })
    pagination: BasePaginationRequest,
    @Args('includeDeleted', { type: () => Boolean, nullable: true })
    includeDeleted?: boolean,
  ) {
    let locationIds: number[] | undefined;
    // if (currentUser.isStaffUser()) {
    //   const values = await this.entityConfigService.getConfigValues(
    //     ENTITY_TYPE_USER,
    //     currentUser.userId,
    //     CONFIG_KEY_LOCATION_ID,
    //   );
    //   locationIds = values.map((s) => parseInt(s, 10));
    // }

    return this.locationService.paginatedLocations(
      includeDeleted,
      pagination,
      locationIds,
    );
  }

  @SetMetadata('routeMetadata', 'updateLocation')
  @Mutation(() => Location)
  updateLocation(
    @Args('updateLocationRequest')
    updateLocationInput: UpdateLocationRequestDto,
  ) {
    return this.locationService.updateLocation(updateLocationInput);
  }

  @SetMetadata('routeMetadata', 'removeLocation')
  @Mutation(() => Boolean)
  async removeLocation(@Args('id', { type: () => Int }) id: number) {
    return this.locationService.toggleDelete(id);
  }

  @SetMetadata('routeMetadata', 'location')
  @Query(() => Location, { name: 'location' })
  findOne(
    @Args('id', { type: () => Int }) id: number,
    @Args('includeDeleted', { type: () => Boolean, nullable: true })
    includeDeleted?: boolean,
  ) {
    return this.locationService.getLocationById(id, { includeDeleted });
  }
}
