export class CreatePushNotificationRequestDto {
  id?: string;
  userId?: string;
  title?: string;
  message?: string;
  isShowable?: boolean;
  redirectAction?: string;
  redirectId?: string;
  isRead?: boolean;
}
