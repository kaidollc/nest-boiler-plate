/* eslint-disable @typescript-eslint/no-unsafe-member-access */
import { Inject, Injectable } from '@nestjs/common';
import { BaseRepository } from 'src/core/repository/base.repository';
import { NOTIFICATION } from 'src/database/constants';
import { Notification } from 'src/database/models';
import {
  NotificationFilterRequestDto,
  NotificationsResponseDto,
} from '../dtos';
import { orderByClauses } from 'src/modules/gql/base/base.db-clauses.service';
import { Op } from 'sequelize';

@Injectable()
export class NotificationRepository extends BaseRepository<Notification> {
  constructor(
    @Inject(NOTIFICATION)
    private readonly notificationModel: typeof Notification,
  ) {
    super(notificationModel);
  }

  async getFilteredNotifications(
    filter: NotificationFilterRequestDto,
  ): Promise<NotificationsResponseDto> {
    const {
      skip,
      take,
      sortByColumn,
      sortOrder,
      fromDate,
      toDate,
      keyword,
      ...whereFilters
    } = filter;

    const where: Record<string | symbol, any> = { ...whereFilters };
    if (keyword) {
      where[Op.or] = [
        { title: { [Op.like]: `%${keyword}%` } },
        { message: { [Op.like]: `%${keyword}%` } },
      ];
    }
    if (fromDate || toDate) {
      const dateRange: Record<string | symbol, any> = {};
      if (fromDate) {
        dateRange[Op.gte] = new Date(fromDate);
      }
      if (toDate) {
        const endOfDay = new Date(toDate);
        endOfDay.setHours(23, 59, 59, 999);
        dateRange[Op.lte] = endOfDay;
      }
      where.createdAt = dateRange;
    }

    return this.findAndCountAll({
      offset: skip,
      limit: take,
      where,
      order: orderByClauses.orderByMultiple([
        { column: 'isRead', direction: 'ASC' },
        { column: sortByColumn, direction: sortOrder },
      ]),
    });
  }

  async getNotificationsByQuery(query: string): Promise<Notification[]> {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
    const queryObj = JSON.parse(query);
    // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
    return this.findAll({
      // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
      where: queryObj.where ?? {},
      // @typescript-eslint/no-unsafe-member-access
      ...(queryObj.top && { limit: Number(queryObj.top) }),
      ...(queryObj.skip && { offset: Number(queryObj.skip) }),
      order: [['createdAt', 'desc']],
    });
  }

  async countUnread(userId: number | null): Promise<number> {
    return this.count({
      where: { userId, isRead: false },
    });
  }

  async markAsRead(
    userId: number | null,
    notificationId: number,
  ): Promise<boolean> {
    const notification = await this.findOne({
      where: {
        id: notificationId,
        userId,
        isRead: false,
      },
    });
    if (notification) {
      const fieldsToUpdate: Partial<Notification> = {};
      fieldsToUpdate.isRead = true;
      notification.set(fieldsToUpdate);
      await notification.save();
      return true;
    }
    return false;
  }

  async hideNotification(
    userId: number | null,
    notificationId: number,
  ): Promise<boolean> {
    const notification = await this.findOne({
      where: {
        id: notificationId,
        userId,
        isShowable: true,
      },
    });
    if (notification) {
      const fieldsToUpdate: Partial<Notification> = {};
      fieldsToUpdate.isShowable = false;
      notification.set(fieldsToUpdate);
      await notification.save();
      return true;
    }
    return false;
  }

  async markAllAsRead(userId: number | null): Promise<number> {
    const notifications = await this.findAll({
      where: { userId, isRead: false },
    });

    if (!notifications?.length) {
      return 0;
    }

    const updatePromises = notifications.map((notification) => {
      notification.isRead = true;
      return notification.save();
    });

    await Promise.all(updatePromises);
    return notifications.length;
  }
}
