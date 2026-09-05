import { ObjectType } from '@nestjs/graphql';
import { AuthenticatedUserResponseDto } from 'src/modules/auth/dtos';
import { PaginatedResponse } from 'src/modules/gql/base/dto';

@ObjectType()
export class UsersResponse extends PaginatedResponse(
  AuthenticatedUserResponseDto,
) {}
