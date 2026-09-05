import { ObjectType } from '@nestjs/graphql';
import { Location } from 'src/database/models';
import { PaginatedResponse } from 'src/modules/gql/base/dto';

@ObjectType()
export class LocationResponse extends PaginatedResponse(Location) {}
