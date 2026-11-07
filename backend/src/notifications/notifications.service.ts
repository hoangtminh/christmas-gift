import { Injectable, Logger } from '@nestjs/common';
import { Subject, Observable } from 'rxjs';
import { filter, map } from 'rxjs/operators';
import { Notification } from '../entities/notification.entity';
import { SupabaseService } from '../storage/supabase.service';

export interface NotificationPayload {
  userId: string;
  notification: Notification;
}

@Injectable()
export class NotificationsService {
  private readonly logger = new Logger(NotificationsService.name);
  private notificationStream$ = new Subject<NotificationPayload>();

  constructor(private readonly supabaseService: SupabaseService) {}

  async createNotification(
    userId: string,
    treeId: string,
    wishId: string,
    title: string,
    message: string,
    senderName: string,
  ): Promise<Notification> {
    const { data: saved, error } = await this.supabaseService.notifications
      .insert({
        userId,
        treeId,
        wishId,
        title,
        message,
        senderName,
        isRead: false,
      })
      .select()
      .single();

    if (error || !saved) {
      this.logger.warn(`Failed to create notification for user ${userId}: ${error?.message}`);
      return {
        id: '',
        userId,
        treeId,
        wishId,
        title,
        message,
        senderName,
        isRead: false,
        createdAt: new Date().toISOString(),
      };
    }

    this.logger.log(`Created notification for user ${userId}: ${title}`);

    // Push to SSE stream
    this.notificationStream$.next({
      userId,
      notification: saved,
    });

    return saved;
  }

  async getUserNotifications(userId: string) {
    const { data: list } = await this.supabaseService.notifications
      .select('*')
      .eq('userId', userId)
      .order('createdAt', { ascending: false })
      .limit(50);

    const { count: unreadCount } = await this.supabaseService.notifications
      .select('*', { count: 'exact', head: true })
      .eq('userId', userId)
      .eq('isRead', false);

    return { list: list || [], unreadCount: unreadCount || 0 };
  }

  async markAsRead(id: string, userId: string) {
    await this.supabaseService.notifications
      .update({ isRead: true })
      .eq('id', id)
      .eq('userId', userId);
    return { success: true };
  }

  async markAllAsRead(userId: string) {
    await this.supabaseService.notifications
      .update({ isRead: true })
      .eq('userId', userId)
      .eq('isRead', false);
    return { success: true };
  }

  getSseStream(userId: string): Observable<{ data: Notification }> {
    return this.notificationStream$.asObservable().pipe(
      filter((payload) => payload.userId === userId),
      map((payload) => ({ data: payload.notification })),
    );
  }
}
