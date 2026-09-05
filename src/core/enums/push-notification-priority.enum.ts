import { registerEnumType } from '@nestjs/graphql';

export enum PushNotificationPriorityEnum {
  High = 'high',
  Normal = 'normal',
}

// Register it for GraphQL usage
registerEnumType(PushNotificationPriorityEnum, {
  name: 'PushNotificationPriorityEnum',
  description: 'Priority for sending push notification',
});
