import { Field, Int, ObjectType } from '@nestjs/graphql';
import { Notification } from 'src/database/models/';

@ObjectType()
export class NotificationsResponseDto {
  @Field(() => [Notification], { nullable: 'itemsAndList' })
  rows: Notification[];
  @Field(() => Int, { nullable: true })
  count?: number;
}
