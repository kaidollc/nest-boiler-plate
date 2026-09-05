import { Field, Int, ObjectType } from '@nestjs/graphql';
import { Role } from 'src/database/models/';

@ObjectType()
export class RolesResponse {
  @Field(() => [Role], { nullable: 'itemsAndList' })
  rows: Role[];
  @Field(() => Int, { nullable: true })
  count?: number;
}
