/* eslint-disable @typescript-eslint/no-unsafe-member-access */
import { SetMetadata, UseGuards } from '@nestjs/common';
import {
  Args,
  Mutation,
  Resolver,
  Query,
  Int,
  Subscription,
} from '@nestjs/graphql';
import { Notification } from 'src/database/models';
import { JwtAuthGuard } from 'src/modules/auth/guards';
import { FcmTokenService, NotificationService } from '../services';
import {
  DeleteFcmTokenRequestDto,
  FcmTokenDto,
  NotificationFilterRequestDto,
  NotificationsResponseDto,
  SendPushNotificationRequestDto,
} from '../dtos';
import { BasePaginationRequest } from 'src/modules/gql/base/dto';
import { CurrentUser, IToken, ITokenWithHelpers } from 'src/core';
import { notificationPubSub } from '../notification.pubsub';
import { Public } from 'src/core/decorators/public-api.decorator';

@UseGuards(JwtAuthGuard)
@Resolver(() => Notification)
export class NotificationResolver {
  constructor(
    private readonly notificationService: NotificationService,
    private readonly fcmTokenService: FcmTokenService,
  ) {}

  @SetMetadata('routeMetadata', 'saveFcmToken')
  @Mutation(() => Boolean)
  async saveFcmToken(
    @CurrentUser() user: ITokenWithHelpers,
    @Args('saveFcmTokenRequest')
    fcmTokenRequest: FcmTokenDto,
  ) {
    if (!fcmTokenRequest?.fcmToken?.length)
      throw new Error('Fcm Token is required');
    fcmTokenRequest.userId = user.userId;
    await this.fcmTokenService.upsertFcmToken(fcmTokenRequest);
    return true;
  }

  @SetMetadata('routeMetadata', 'removeFcmToken')
  @Mutation(() => Boolean)
  async removeFcmToken(
    @CurrentUser() user: ITokenWithHelpers,
    @Args('removeFcmTokenRequest')
    fcmTokenRequest: DeleteFcmTokenRequestDto,
  ) {
    fcmTokenRequest.userId = user.userId;
    await this.fcmTokenService.deleteFcmToken(fcmTokenRequest);
    return true;
  }

  //   @SetMetadata('routeMetadata', 'createDonation')
  @Mutation(() => Boolean)
  async testPushNotificationForBackendOnly() {
    // @CurrentUser() user: IToken,
    await this.notificationService.testPushNotification();
    return true;
  }

  @Mutation(() => Boolean)
  async sendPushNotification(
    @Args('sendPushNotificationRequest')
    sendPushNotificationRequest: SendPushNotificationRequestDto,
  ) {
    await this.notificationService.sendPushNotificationSingle(
      sendPushNotificationRequest,
    );
    return true;
  }

  @Mutation(() => Boolean)
  async sendPushNotifications(
    @Args('sendPushNotificationRequest')
    sendPushNotificationRequest: SendPushNotificationRequestDto,
  ) {
    await this.notificationService.sendPushNotifications(
      sendPushNotificationRequest,
    );
    return true;
  }

  @SetMetadata('routeMetadata', 'notifications')
  @Query(() => NotificationsResponseDto, { nullable: true })
  async notifications(
    @CurrentUser() user: ITokenWithHelpers,
    @Args('notificationsFilterRequest', {
      nullable: true,
      defaultValue: new BasePaginationRequest(),
    })
    notificationsFilterRequest: NotificationFilterRequestDto,
    // @Args('includeDeleted', { type: () => Boolean, nullable: true })
    // includeDeleted?: boolean,
  ): Promise<NotificationsResponseDto> {
    if (user.isMobileUser()) {
      notificationsFilterRequest.userId = user.userId;
      notificationsFilterRequest.isShowable = true; // only show showable notifications to the user
    } else if (user.isAdminOrSaasAdmin()) {
      notificationsFilterRequest.userId = null;
      notificationsFilterRequest.showAll = true; // show all notifications to admin, including non-showable ones
    }

    if (
      notificationsFilterRequest.showAll ||
      (user.isAdminOrSaasAdmin() && !notificationsFilterRequest.isShowable)
    ) {
      delete notificationsFilterRequest.isShowable;
    }
    delete notificationsFilterRequest.showAll;
    return this.notificationService.getAllNotifications(
      notificationsFilterRequest,
      //   includeDeleted,
    );
  }

  @SetMetadata('routeMetadata', 'markNotificationAsRead')
  @Mutation(() => Boolean)
  async markNotificationAsRead(
    @CurrentUser() user: ITokenWithHelpers,
    @Args('notificationId', { type: () => Int }) id: number,
  ): Promise<boolean> {
    let userId: number | null = null;
    if (user.isMobileUser()) {
      userId = user.userId;
    }
    return this.notificationService.readNotification(userId, id);
  }

  @SetMetadata('routeMetadata', 'hideNotification')
  @Mutation(() => Boolean)
  async hideNotification(
    @CurrentUser() user: ITokenWithHelpers,
    @Args('notificationId', { type: () => Int }) id: number,
  ): Promise<boolean> {
    let userId: number | null = null;
    if (user.isMobileUser()) {
      userId = user.userId;
    }
    return await this.notificationService.hideNotification(userId, id);
  }

  @SetMetadata('routeMetadata', 'countUnreadNotifications')
  @Query(() => Int)
  async countUnreadNotifications(
    @CurrentUser() user: ITokenWithHelpers,
  ): Promise<number> {
    let userId: number | null = null;
    if (user.isMobileUser()) {
      userId = user.userId;
    }
    return this.notificationService.countUnreadNotifications(userId);
  }

  @SetMetadata('routeMetadata', 'markAllNotificationsAsRead')
  @Query(() => Int)
  async markAllNotificationsAsRead(
    @CurrentUser() user: ITokenWithHelpers,
  ): Promise<number> {
    let userId: number | null = null;
    if (user.isMobileUser()) {
      userId = user.userId;
    }
    return this.notificationService.readAllNotificationsByUserId(userId);
  }

  // @Subscription(() => Boolean, {
  //   filter: (payload: any, variables, context: { user: any }) =>
  //     payload.userId === context.user.userId,
  // })
  // notificationCreated(@Args('userId') userId: string) {
  //   return notificationPubSub.asyncIterator('notificationCreated');
  // }

  @Public()
  @Subscription(() => Int, {
    filter: (payload, variables, context: { user: IToken }) => {
      // console.log('payload:', payload);

      // console.log(
      //   'in filter',
      //   payload.userId === context.user.userId,
      //   !payload.userId && payload.forAdmin,
      // );
      // eslint-disable-next-line @typescript-eslint/no-unsafe-return
      return (
        payload.userId === context.user.userId ||
        (!payload.userId && payload.forAdmin)
      );
    },
    // eslint-disable-next-line @typescript-eslint/no-unsafe-return
    resolve: (payload) => payload.unreadCountUpdated,
  })
  unreadCountUpdated() {
    // console.log('in unreadCountUpdated');

    return notificationPubSub.asyncIterableIterator('unreadCountUpdated');
  }
}
