import { NotificationTypeEnum } from 'src/core';

export class CreateNotificationRequestDto {
  id?: number;
  userId?: number;
  title?: string;
  message?: string;
  isShowable?: boolean;
  redirectAction?: NotificationTypeEnum;
  redirectId?: string;
  isRead?: boolean;
}
