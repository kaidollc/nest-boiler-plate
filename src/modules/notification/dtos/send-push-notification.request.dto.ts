import { Field, InputType } from '@nestjs/graphql';
import { PushNotificationPriorityEnum } from 'src/core';

@InputType()
export class SendPushNotificationRequestDto {
  @Field(() => [String])
  fcmTokens: string[];
  @Field()
  title: string;
  @Field()
  body: string;
  @Field(() => PushNotificationPriorityEnum, {
    nullable: true,
    description: 'Priority to send push notification.',
  })
  priority?: 'high' | 'normal' | undefined;
  @Field({ nullable: true })
  action?: string;
}
