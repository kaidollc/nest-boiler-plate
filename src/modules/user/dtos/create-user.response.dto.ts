import { Field, ObjectType } from '@nestjs/graphql';
import { User } from '../../../database/models';

@ObjectType()
export class CreateUserResponseDto extends User {
  @Field({ nullable: true })
  oneTimePassword: string;
}
