import { Inject, Injectable } from '@nestjs/common';
import { BaseRepository } from '../../../core/repository/base.repository';
import { Location } from '../../../database/models';
import { FindAttributeOptions } from 'sequelize';
import { LOCATION } from 'src/database/constants';

@Injectable()
export class LocationRepository extends BaseRepository<Location> {
  constructor(
    @Inject(LOCATION)
    private readonly locationModel: typeof Location,
  ) {
    super(locationModel);
  }

  async findById(locationId: number) {
    return this.findOne({ where: { locationId } });
  }

  /**
   * Finds an location by its ID with optional attribute selection.
   * @param id The ID of the location to find.
   * @param options An optional object to configure the query.
   * @param options.attributes A list of attributes to return.
   * @param options.includeDeleted Whether to include soft-deleted locations.
   * @returns A promise that resolves to the found location.
   * @throws An error if the location is not found.
   */
  async findLocationById(
    locationId: number,
    options?: {
      attributes?: FindAttributeOptions;
      includeDeleted?: boolean;
    },
  ): Promise<Location> {
    const { attributes, includeDeleted = false } = options || {};

    const location = await this.findOne({
      where: { locationId },
      paranoid: !includeDeleted,
      attributes,
    });

    if (!location) {
      throw new Error(`Location with ID ${locationId} not found.`);
    }

    return location;
  }
}
