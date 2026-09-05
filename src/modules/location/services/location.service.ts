import { Injectable } from '@nestjs/common';
import { LocationRepository } from '../repositories/location.respository';
import { BasePaginationRequest } from 'src/modules/gql/base/dto';
import { LocationResponse } from '../dtos';
import { FindAttributeOptions, Op } from 'sequelize';
import { orderByClauses } from 'src/modules/gql/base/base.db-clauses.service';
import { FtpService } from 'src/modules/common/services';
import { Location } from 'src/database/models/Location';
import { UpdateLocationRequestDto } from '../dtos/update-location.request.dto';

@Injectable()
export class LocationService {
  constructor(
    private readonly locationRepository: LocationRepository,
    private readonly ftpService: FtpService,
  ) {}

  async createLocation(locationRequest: any): Promise<Location> {
    // const { ...rest } = locationRequest;
    const location = await this.locationRepository.create(locationRequest);
    // if (defaultBankId != null) {
    // await this.entityConfigService.setConfig(
    //   ENTITY_TYPE_LOCATION,
    //   location.locationId!,
    //   CONFIG_KEY_DEFAULT_BANK_ID,
    //   String(defaultBankId),
    // );
    // }
    return location;
  }

  async paginatedLocations(
    includeDeleted = false,
    pagination: BasePaginationRequest,
    locationIds?: number[],
  ): Promise<LocationResponse> {
    const where =
      locationIds != null
        ? { locationId: { [Op.in]: locationIds } }
        : undefined;
    return await this.locationRepository.findAndCountAll({
      paranoid: !includeDeleted,
      where,
      limit: pagination.take,
      offset: pagination.skip,
      order: orderByClauses.orderBy(
        pagination.sortByColumn,
        pagination.sortOrder,
      ),
    });
  }

  async getLocationById(
    id: number,
    options?: {
      attributes?: FindAttributeOptions;
      includeDeleted?: boolean;
    },
  ): Promise<any> {
    const location = await this.locationRepository.findLocationById(
      id,
      options,
    );
    return location.toJSON();
  }

  async updateLocation(
    updateLocationRequest: UpdateLocationRequestDto,
  ): Promise<Location> {
    const existingLocation = await this.locationRepository.findLocationById(
      updateLocationRequest.locationId,
    );

    const fieldsToUpdate: Partial<UpdateLocationRequestDto> = {};
    if (
      updateLocationRequest.name !== undefined &&
      updateLocationRequest.name !== existingLocation.name
    ) {
      fieldsToUpdate.name = updateLocationRequest.name;
    }
    if (
      updateLocationRequest.description !== undefined &&
      updateLocationRequest.description !== existingLocation.description
    ) {
      fieldsToUpdate.description = updateLocationRequest.description;
    }

    existingLocation.set(fieldsToUpdate);
    await existingLocation.save();

    if (updateLocationRequest.defaultBankId !== undefined) {
      // await this.entityConfigService.setConfig(
      //   ENTITY_TYPE_LOCATION,
      //   updateLocationRequest.locationId,
      //   CONFIG_KEY_DEFAULT_BANK_ID,
      //   updateLocationRequest.defaultBankId != null
      //     ? String(updateLocationRequest.defaultBankId)
      //     : '',
      // );
    }

    return existingLocation.toJSON();
  }

  async toggleDelete(id: number): Promise<boolean> {
    await this.locationRepository.toggleParanoid({ where: { locationId: id } });
    return true;
  }
}
