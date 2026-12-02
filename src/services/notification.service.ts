import { apiService } from './api';
import { Notification, PaginatedResponse } from '../types';

/**
 * Notification Service
 * Handles all notification-related operations
 */
class NotificationService {
  /**
   * Get notifications for user
   */
  async getNotifications(userId: string, page: number = 1, limit: number = 20, filters?: {
    read?: boolean;
    type?: string;
  }): Promise<PaginatedResponse<Notification>> {
    try {
      const response = await apiService.getPaginated<Notification>(
        `/users/${userId}/notifications`,
        page,
        limit,
        filters
      );
      return response.data;
    } catch (error) {
      console.error('Get notifications error:', error);
      throw error;
    }
  }

  /**
   * Get notification by ID
   */
  async getNotification(userId: string, notificationId: string): Promise<Notification> {
    try {
      const response = await apiService.get<Notification>(`/users/${userId}/notifications/${notificationId}`);
      if (response.data.success && response.data.data) {
        return response.data.data;
      }
      throw new Error('Failed to get notification');
    } catch (error) {
      console.error('Get notification error:', error);
      throw error;
    }
  }

  /**
   * Mark notification as read
   */
  async markAsRead(userId: string, notificationId: string): Promise<void> {
    try {
      await apiService.patch(`/users/${userId}/notifications/${notificationId}`, { read: true });
    } catch (error) {
      console.error('Mark notification as read error:', error);
      throw error;
    }
  }

  /**
   * Mark notification as unread
   */
  async markAsUnread(userId: string, notificationId: string): Promise<void> {
    try {
      await apiService.patch(`/users/${userId}/notifications/${notificationId}`, { read: false });
    } catch (error) {
      console.error('Mark notification as unread error:', error);
      throw error;
    }
  }

  /**
   * Mark all notifications as read
   */
  async markAllAsRead(userId: string): Promise<void> {
    try {
      await apiService.post(`/users/${userId}/notifications/mark-all-read`);
    } catch (error) {
      console.error('Mark all notifications as read error:', error);
      throw error;
    }
  }

  /**
   * Delete notification
   */
  async deleteNotification(userId: string, notificationId: string): Promise<void> {
    try {
      await apiService.delete(`/users/${userId}/notifications/${notificationId}`);
    } catch (error) {
      console.error('Delete notification error:', error);
      throw error;
    }
  }

  /**
   * Delete all notifications
   */
  async deleteAllNotifications(userId: string): Promise<void> {
    try {
      await apiService.delete(`/users/${userId}/notifications`);
    } catch (error) {
      console.error('Delete all notifications error:', error);
      throw error;
    }
  }

  /**
   * Get unread count
   */
  async getUnreadCount(userId: string): Promise<number> {
    try {
      const response = await apiService.get<{ count: number }>(`/users/${userId}/notifications/unread-count`);
      if (response.data.success && response.data.data) {
        return response.data.data.count;
      }
      return 0;
    } catch (error) {
      console.error('Get unread count error:', error);
      throw error;
    }
  }

  /**
   * Get notification settings
   */
  async getNotificationSettings(userId: string): Promise<Record<string, boolean>> {
    try {
      const response = await apiService.get<Record<string, boolean>>(`/users/${userId}/notification-settings`);
      if (response.data.success && response.data.data) {
        return response.data.data;
      }
      return {};
    } catch (error) {
      console.error('Get notification settings error:', error);
      throw error;
    }
  }

  /**
   * Update notification settings
   */
  async updateNotificationSettings(userId: string, settings: Record<string, boolean>): Promise<void> {
    try {
      await apiService.patch(`/users/${userId}/notification-settings`, settings);
    } catch (error) {
      console.error('Update notification settings error:', error);
      throw error;
    }
  }

  /**
   * Subscribe to notifications
   */
  async subscribe(userId: string, subscription: PushSubscription): Promise<void> {
    try {
      await apiService.post(`/users/${userId}/notifications/subscribe`, {
        endpoint: subscription.endpoint,
        keys: {
          p256dh: subscription.toJSON().keys?.p256dh,
          auth: subscription.toJSON().keys?.auth,
        },
      });
    } catch (error) {
      console.error('Subscribe to notifications error:', error);
      throw error;
    }
  }

  /**
   * Unsubscribe from notifications
   */
  async unsubscribe(userId: string): Promise<void> {
    try {
      await apiService.post(`/users/${userId}/notifications/unsubscribe`);
    } catch (error) {
      console.error('Unsubscribe from notifications error:', error);
      throw error;
    }
  }

  /**
   * Test notification
   */
  async sendTestNotification(userId: string): Promise<void> {
    try {
      await apiService.post(`/users/${userId}/notifications/test`);
    } catch (error) {
      console.error('Send test notification error:', error);
      throw error;
    }
  }

  /**
   * Get notification preferences
   */
  async getNotificationPreferences(userId: string): Promise<{
    email: boolean;
    push: boolean;
    sms: boolean;
    types: Record<string, boolean>;
    frequency: 'realtime' | 'daily' | 'weekly';
    quietHoursEnabled: boolean;
    quietHoursStart?: string;
    quietHoursEnd?: string;
  }> {
    try {
      const response = await apiService.get<{
        email: boolean;
        push: boolean;
        sms: boolean;
        types: Record<string, boolean>;
        frequency: 'realtime' | 'daily' | 'weekly';
        quietHoursEnabled: boolean;
        quietHoursStart?: string;
        quietHoursEnd?: string;
      }>(`/users/${userId}/notification-preferences`);
      
      if (response.data.success && response.data.data) {
        return response.data.data;
      }
      throw new Error('Failed to get notification preferences');
    } catch (error) {
      console.error('Get notification preferences error:', error);
      throw error;
    }
  }

  /**
   * Update notification preferences
   */
  async updateNotificationPreferences(userId: string, preferences: {
    email?: boolean;
    push?: boolean;
    sms?: boolean;
    types?: Record<string, boolean>;
    frequency?: 'realtime' | 'daily' | 'weekly';
    quietHoursEnabled?: boolean;
    quietHoursStart?: string;
    quietHoursEnd?: string;
  }): Promise<void> {
    try {
      await apiService.patch(`/users/${userId}/notification-preferences`, preferences);
    } catch (error) {
      console.error('Update notification preferences error:', error);
      throw error;
    }
  }

  /**
   * Snooze notifications
   */
  async snoozeNotifications(userId: string, duration: number): Promise<void> {
    try {
      await apiService.post(`/users/${userId}/notifications/snooze`, { duration });
    } catch (error) {
      console.error('Snooze notifications error:', error);
      throw error;
    }
  }

  /**
   * Unsnooze notifications
   */
  async unsnoozeNotifications(userId: string): Promise<void> {
    try {
      await apiService.post(`/users/${userId}/notifications/unsnooze`);
    } catch (error) {
      console.error('Unsnooze notifications error:', error);
      throw error;
    }
  }

  /**
   * Get notification history
   */
  async getNotificationHistory(userId: string, startDate: Date, endDate: Date): Promise<Notification[]> {
    try {
      const response = await apiService.get<Notification[]>(`/users/${userId}/notification-history`, {
        params: {
          startDate: startDate.toISOString(),
          endDate: endDate.toISOString(),
        },
      });
      
      if (response.data.success && response.data.data) {
        return response.data.data;
      }
      return [];
    } catch (error) {
      console.error('Get notification history error:', error);
      throw error;
    }
  }

  /**
   * Archive notification
   */
  async archiveNotification(userId: string, notificationId: string): Promise<void> {
    try {
      await apiService.post(`/users/${userId}/notifications/${notificationId}/archive`);
    } catch (error) {
      console.error('Archive notification error:', error);
      throw error;
    }
  }

  /**
   * Unarchive notification
   */
  async unarchiveNotification(userId: string, notificationId: string): Promise<void> {
    try {
      await apiService.post(`/users/${userId}/notifications/${notificationId}/unarchive`);
    } catch (error) {
      console.error('Unarchive notification error:', error);
      throw error;
    }
  }

  /**
   * Get archived notifications
   */
  async getArchivedNotifications(userId: string, page: number = 1, limit: number = 20): Promise<PaginatedResponse<Notification>> {
    try {
      const response = await apiService.getPaginated<Notification>(
        `/users/${userId}/notifications/archived`,
        page,
        limit
      );
      return response.data;
    } catch (error) {
      console.error('Get archived notifications error:', error);
      throw error;
    }
  }

  /**
   * Pin notification
   */
  async pinNotification(userId: string, notificationId: string): Promise<void> {
    try {
      await apiService.post(`/users/${userId}/notifications/${notificationId}/pin`);
    } catch (error) {
      console.error('Pin notification error:', error);
      throw error;
    }
  }

  /**
   * Unpin notification
   */
  async unpinNotification(userId: string, notificationId: string): Promise<void> {
    try {
      await apiService.post(`/users/${userId}/notifications/${notificationId}/unpin`);
    } catch (error) {
      console.error('Unpin notification error:', error);
      throw error;
    }
  }

  /**
   * Get pinned notifications
   */
  async getPinnedNotifications(userId: string): Promise<Notification[]> {
    try {
      const response = await apiService.get<Notification[]>(`/users/${userId}/notifications/pinned`);
      if (response.data.success && response.data.data) {
        return response.data.data;
      }
      return [];
    } catch (error) {
      console.error('Get pinned notifications error:', error);
      throw error;
    }
  }

  /**
   * Bulk mark as read
   */
  async bulkMarkAsRead(userId: string, notificationIds: string[]): Promise<void> {
    try {
      await apiService.post(`/users/${userId}/notifications/bulk-mark-read`, { notificationIds });
    } catch (error) {
      console.error('Bulk mark as read error:', error);
      throw error;
    }
  }

  /**
   * Bulk delete
   */
  async bulkDelete(userId: string, notificationIds: string[]): Promise<void> {
    try {
      await apiService.post(`/users/${userId}/notifications/bulk-delete`, { notificationIds });
    } catch (error) {
      console.error('Bulk delete error:', error);
      throw error;
    }
  }

  /**
   * Get notification summary
   */
  async getNotificationSummary(userId: string): Promise<{
    total: number;
    unread: number;
    pinned: number;
    archived: number;
    byType: Record<string, number>;
    recentUnread: Notification[];
  }> {
    try {
      const response = await apiService.get<{
        total: number;
        unread: number;
        pinned: number;
        archived: number;
        byType: Record<string, number>;
        recentUnread: Notification[];
      }>(`/users/${userId}/notifications/summary`);
      
      if (response.data.success && response.data.data) {
        return response.data.data;
      }
      throw new Error('Failed to get notification summary');
    } catch (error) {
      console.error('Get notification summary error:', error);
      throw error;
    }
  }
}

export const notificationService = new NotificationService();
export default notificationService;
