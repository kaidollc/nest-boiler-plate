import { Injectable, Logger } from '@nestjs/common';
import { NotificationRepository } from '../repositories';
import { FcmTokenService } from './fcmToken.service';
import {
  CreateNotificationRequestDto,
  NotificationFilterRequestDto,
  NotificationsResponseDto,
  SendPushNotificationRequestDto,
} from '../dtos';
import { Notification } from 'src/database/models';
import * as admin from 'firebase-admin';

@Injectable()
export class NotificationService {
  constructor(
    private readonly notificationRepository: NotificationRepository,
    private readonly fcmTokenService: FcmTokenService,
  ) {}

  async createNotification(
    notification: CreateNotificationRequestDto,
    sendPushNotification = false,
    pushNotificationRequest: SendPushNotificationRequestDto = new SendPushNotificationRequestDto(),
  ): Promise<Notification> {
    const notificationResponse =
      await this.notificationRepository.create(notification);
    if (sendPushNotification) {
      const fcmTokenResult = await this.fcmTokenService.findOneFcmToken({
        userId: notification.userId,
      });
      pushNotificationRequest.fcmTokens = [fcmTokenResult?.fcmToken ?? ''];
      if (fcmTokenResult?.fcmToken?.length)
        void this.sendPushNotificationSingle(pushNotificationRequest);
      //TODO look for sending push-notification to admin web.
    }
    return notificationResponse;
  }

  async getAllNotifications(
    filter: NotificationFilterRequestDto,
  ): Promise<NotificationsResponseDto> {
    if (filter.showAll) {
      delete filter.isShowable;
    }
    delete filter.showAll;
    return await this.notificationRepository.getFilteredNotifications(filter);
  }

  async getNotificationsFiltered(query: string): Promise<Notification[]> {
    return await this.notificationRepository.getNotificationsByQuery(query);
  }

  async countUnreadNotifications(userId: number | null): Promise<number> {
    return this.notificationRepository.countUnread(userId);
  }

  async readNotification(
    userId: number | null,
    notificationId: number,
  ): Promise<boolean> {
    return this.notificationRepository.markAsRead(userId, notificationId);
  }

  async hideNotification(
    userId: number | null,
    notificationId: number,
  ): Promise<boolean> {
    return this.notificationRepository.hideNotification(userId, notificationId);
  }

  async readAllNotificationsByUserId(userId: number | null): Promise<number> {
    return this.notificationRepository.markAllAsRead(userId);
  }

  async testPushNotification() {
    return admin
      .messaging()
      .send({
        topic: 'verify-topic',
        notification: {
          title: 'Verification',
          body: 'Firebase Admin credentials working 🎉',
        },
      })
      .then((res) => console.log('✅ Verified FCM credentials:', res))
      .catch((err) => console.error('❌ FCM verification failed:', err));
  }

  // async sendPushNotification(body: SendPushNotificationRequestDto) {
  //   try {
  //     console.log('SendPushNotification', body);
  //     const fcmTokens = body.fcmTokens?.filter((f) => f != '');

  //     if (!fcmTokens?.length) return;

  //     await admin.messaging(). sendEach sendToDevice(
  //       fcmTokens,
  //       {
  //         data: {
  //           action: body.action ?? 'message',
  //         },
  //         notification: {
  //           sound: 'default',
  //           title: body.title,
  //           body: body.body,
  //           tag: 'message',
  //         },
  //       },
  //       {
  //         mutableContent: false,
  //         contentAvailable: true,
  //         apnsPushType: 'background',
  //         priority: body.priority ?? 'high',
  //       },
  //     );
  //   } catch (error) {
  //     Logger.error('SendPushNotification FAILED:', error);
  //   }
  // }

  async sendPushNotificationSingle(body: SendPushNotificationRequestDto) {
    try {
      if (!body.fcmTokens?.length) return;

      const message: admin.messaging.Message = {
        token: body.fcmTokens[0],
        data: {
          action: body.action ?? 'message',
        },
        notification: {
          // sound: 'default',
          title: body.title,
          body: body.body,
          // tag: 'message',
        },
        apns: {
          headers: {
            'apns-push-type': 'background',
          },
          payload: {
            aps: {
              contentAvailable: true,
            },
          },
        },
      };

      const response = await admin.messaging().send(message);
      console.log('Sent:', response);
    } catch (error) {
      Logger.error('SendPushNotification (single) FAILED:', error);
    }
  }

  async sendPushNotifications(body: SendPushNotificationRequestDto) {
    try {
      console.log('SendPushNotification', body);

      const fcmTokens = body.fcmTokens?.filter((f) => f !== '');

      if (!fcmTokens?.length) return;

      const message = {
        tokens: fcmTokens,
        data: {
          action: body.action ?? 'message',
        },
        notification: {
          sound: 'default',
          title: body.title,
          body: body.body,
          tag: 'message',
        },
        android: {
          priority: body.priority ?? 'high',
        },
        apns: {
          headers: {
            'apns-push-type': 'background',
          },
          payload: {
            aps: {
              contentAvailable: true,
            },
          },
        },
      };

      const response = await admin.messaging().sendEachForMulticast(message);

      console.log(
        'Sent:',
        response.successCount,
        'Failed:',
        response.failureCount,
      );
    } catch (error) {
      Logger.error('SendPushNotification FAILED:', error);
    }
  }
}
