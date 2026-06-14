import { PrismaClient } from '@prisma/client';
import type { NotificationType, Notification, NotificationPreference } from '@prisma/client';
import { emitNotificationToUser } from '../sockets/notification.socket';
import * as emailService from './email.service';
import logger from '../utils/logger';

const prisma = new PrismaClient();

interface CreateNotificationInput {
  userId: string;
  type: NotificationType;
  title: string;
  message: string;
  data?: any;
  sendEmail?: boolean; // Optional: override email preference
  emailContext?: any; // Additional context for email templates
}

interface GetNotificationsQuery {
  page?: number;
  limit?: number;
  type?: NotificationType;
  isRead?: boolean;
}

/**
 * Create a new notification and emit via WebSocket
 */
export const createNotification = async (input: CreateNotificationInput): Promise<Notification> => {
  try {
    const notification = await prisma.notification.create({
      data: {
        userId: input.userId,
        type: input.type,
        title: input.title,
        message: input.message,
        data: input.data || {},
      },
      include: {
        user: true, // Include user for email sending
      },
    });

    logger.info(`Notification created: ${notification.id} for user ${input.userId}`);

    // Emit real-time notification via WebSocket
    emitNotificationToUser(input.userId, 'notification:new', {
      id: notification.id,
      type: notification.type,
      title: notification.title,
      message: notification.message,
      data: notification.data,
      createdAt: notification.createdAt,
    });

    // Send email if enabled and user preferences allow
    const shouldEmail = input.sendEmail !== false && (await shouldSendEmail(input.userId, input.type));
    
    if (shouldEmail && notification.user.email) {
      const emailContext = input.emailContext || {};
      emailContext.userName = `${notification.user.firstName} ${notification.user.lastName}`;
      
      // Send email asynchronously (don't wait for it)
      emailService.sendNotificationEmail(notification.user.email, input.type, emailContext)
        .catch(err => logger.error('Error sending notification email:', err));
    }

    return notification;
  } catch (error) {
    logger.error('Error creating notification:', error);
    throw new Error('Failed to create notification');
  }
};

/**
 * Get user notifications with pagination and filters
 */
export const getUserNotifications = async (
  userId: string,
  query: GetNotificationsQuery = {}
): Promise<{
  notifications: Notification[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}> => {
  try {
    const page = Math.max(1, query.page || 1);
    const limit = Math.min(100, Math.max(1, query.limit || 20));
    const skip = (page - 1) * limit;

    // Build where clause
    const where: any = { userId };
    if (query.type) {
      where.type = query.type;
    }
    if (query.isRead !== undefined) {
      where.isRead = query.isRead;
    }

    // Get notifications with pagination
    const [notifications, total] = await Promise.all([
      prisma.notification.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
      }),
      prisma.notification.count({ where }),
    ]);

    return {
      notifications,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  } catch (error) {
    logger.error('Error fetching notifications:', error);
    throw new Error('Failed to fetch notifications');
  }
};

/**
 * Get unread notification count for a user
 */
export const getUnreadCount = async (userId: string): Promise<number> => {
  try {
    return await prisma.notification.count({
      where: {
        userId,
        isRead: false,
      },
    });
  } catch (error) {
    logger.error('Error getting unread count:', error);
    throw new Error('Failed to get unread count');
  }
};

/**
 * Mark a notification as read
 */
export const markAsRead = async (notificationId: string, userId: string): Promise<Notification> => {
  try {
    // Verify notification belongs to user
    const notification = await prisma.notification.findFirst({
      where: {
        id: notificationId,
        userId,
      },
    });

    if (!notification) {
      throw new Error('Notification not found');
    }

    if (notification.isRead) {
      return notification; // Already read
    }

    // Update notification
    const updatedNotification = await prisma.notification.update({
      where: { id: notificationId },
      data: {
        isRead: true,
        readAt: new Date(),
      },
    });

    logger.info(`Notification marked as read: ${notificationId} by user ${userId}`);

    // Emit update via WebSocket
    emitNotificationToUser(userId, 'notification:read', {
      id: updatedNotification.id,
      isRead: true,
      readAt: updatedNotification.readAt,
    });

    return updatedNotification;
  } catch (error) {
    logger.error('Error marking notification as read:', error);
    throw error;
  }
};

/**
 * Mark all notifications as read for a user
 */
export const markAllAsRead = async (userId: string): Promise<number> => {
  try {
    const result = await prisma.notification.updateMany({
      where: {
        userId,
        isRead: false,
      },
      data: {
        isRead: true,
        readAt: new Date(),
      },
    });

    logger.info(`Marked ${result.count} notifications as read for user ${userId}`);

    // Emit update via WebSocket
    emitNotificationToUser(userId, 'notification:read-all', {
      count: result.count,
      timestamp: new Date().toISOString(),
    });

    return result.count;
  } catch (error) {
    logger.error('Error marking all notifications as read:', error);
    throw new Error('Failed to mark all notifications as read');
  }
};

/**
 * Delete a notification
 */
export const deleteNotification = async (notificationId: string, userId: string): Promise<void> => {
  try {
    // Verify notification belongs to user
    const notification = await prisma.notification.findFirst({
      where: {
        id: notificationId,
        userId,
      },
    });

    if (!notification) {
      throw new Error('Notification not found');
    }

    await prisma.notification.delete({
      where: { id: notificationId },
    });

    logger.info(`Notification deleted: ${notificationId} by user ${userId}`);

    // Emit update via WebSocket
    emitNotificationToUser(userId, 'notification:deleted', {
      id: notificationId,
    });
  } catch (error) {
    logger.error('Error deleting notification:', error);
    throw error;
  }
};

/**
 * Get user notification preferences
 */
export const getUserPreferences = async (userId: string): Promise<NotificationPreference> => {
  try {
    let preferences = await prisma.notificationPreference.findUnique({
      where: { userId },
    });

    // Create default preferences if they don't exist
    if (!preferences) {
      preferences = await prisma.notificationPreference.create({
        data: { userId },
      });
      logger.info(`Created default notification preferences for user ${userId}`);
    }

    return preferences;
  } catch (error) {
    logger.error('Error getting user preferences:', error);
    throw new Error('Failed to get notification preferences');
  }
};

/**
 * Update user notification preferences
 */
export const updateUserPreferences = async (
  userId: string,
  updates: Partial<Omit<NotificationPreference, 'id' | 'userId' | 'createdAt' | 'updatedAt'>>
): Promise<NotificationPreference> => {
  try {
    // Ensure preferences exist
    await getUserPreferences(userId);

    const preferences = await prisma.notificationPreference.update({
      where: { userId },
      data: updates,
    });

    logger.info(`Updated notification preferences for user ${userId}`);

    return preferences;
  } catch (error) {
    logger.error('Error updating user preferences:', error);
    throw new Error('Failed to update notification preferences');
  }
};

/**
 * Check if user wants email notifications for a specific type
 */
export const shouldSendEmail = async (userId: string, type: NotificationType): Promise<boolean> => {
  try {
    const preferences = await getUserPreferences(userId);

    switch (type) {
      case 'ORDER_CREATED':
      case 'ORDER_CONFIRMED':
      case 'ORDER_SHIPPED':
      case 'ORDER_DELIVERED':
      case 'ORDER_CANCELLED':
        return preferences.emailOrders;

      case 'INSPECTION_COMPLETED':
      case 'INSPECTION_FAILED':
        return preferences.emailInspections;

      case 'PAYMENT_RECEIVED':
      case 'PAYMENT_FAILED':
        return preferences.emailPayments;

      case 'BATCH_CREATED':
      case 'BATCH_SHIPPED':
        return preferences.emailBatches;

      case 'HARVEST_READY':
        return preferences.emailHarvests;

      case 'LOW_STOCK':
      case 'SYSTEM_ALERT':
        return preferences.emailSystemAlerts;

      default:
        return false;
    }
  } catch (error) {
    logger.error('Error checking email preference:', error);
    return false;
  }
};

/**
 * Check if user wants SMS notifications
 */
export const shouldSendSMS = async (userId: string, type: NotificationType): Promise<boolean> => {
  try {
    const preferences = await getUserPreferences(userId);

    if (!preferences.smsEnabled) {
      return false;
    }

    switch (type) {
      case 'ORDER_CONFIRMED':
      case 'ORDER_DELIVERED':
        return preferences.smsOrders;

      case 'PAYMENT_RECEIVED':
        return preferences.smsPayments;

      default:
        return false;
    }
  } catch (error) {
    logger.error('Error checking SMS preference:', error);
    return false;
  }
};

export default {
  createNotification,
  getUserNotifications,
  getUnreadCount,
  markAsRead,
  markAllAsRead,
  deleteNotification,
  getUserPreferences,
  updateUserPreferences,
  shouldSendEmail,
  shouldSendSMS,
};
