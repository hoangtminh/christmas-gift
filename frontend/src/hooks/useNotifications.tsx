'use client';

import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import { toast } from 'sonner';
import { api } from '@/lib/api';
import { WebPushService } from '@/lib/web-push';
import { sound } from '@/lib/sound';
import { useAuth } from './useAuth';

export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  senderName: string;
  treeId?: string;
  wishId?: string;
  isRead: boolean;
  createdAt: string;
}

interface NotificationContextType {
  notifications: NotificationItem[];
  unreadCount: number;
  loading: boolean;
  markAsRead: (id: string) => Promise<void>;
  markAllAsRead: () => Promise<void>;
  requestPushPermission: () => Promise<void>;
  pushStatus: NotificationPermission;
  refreshNotifications: () => Promise<void>;
}

const NotificationContext = createContext<NotificationContextType | undefined>(undefined);

export function NotificationProvider({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [unreadCount, setUnreadCount] = useState<number>(0);
  const [loading, setLoading] = useState(false);
  const [pushStatus, setPushStatus] = useState<NotificationPermission>('default');
  const eventSourceRef = useRef<EventSource | null>(null);

  useEffect(() => {
    setPushStatus(WebPushService.getPermissionStatus());
  }, []);

  const refreshNotifications = useCallback(async () => {
    if (!user) {
      setNotifications([]);
      setUnreadCount(0);
      return;
    }
    try {
      setLoading(true);
      const res = await api.getNotifications();
      setNotifications(res.list || []);
      setUnreadCount(res.unreadCount || 0);
    } catch (e) {
      // not logged in or error
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    refreshNotifications();
  }, [refreshNotifications]);

  // Connect SSE stream
  useEffect(() => {
    if (!user) {
      if (eventSourceRef.current) {
        eventSourceRef.current.close();
        eventSourceRef.current = null;
      }
      return;
    }

    const streamUrl = api.getNotificationStreamUrl();
    const es = new EventSource(streamUrl, { withCredentials: true });
    eventSourceRef.current = es;

    es.onmessage = (event) => {
      try {
        const item: NotificationItem = JSON.parse(event.data);
        
        // Add to notifications state
        setNotifications((prev) => [item, ...prev]);
        setUnreadCount((prev) => prev + 1);

        // Play festive bell chime
        sound.playBellChime();

        // Trigger Sonner festive toast
        toast.success(item.title, {
          description: item.message,
          duration: 6000,
          icon: '🎄',
        });

        // Trigger Browser Web Push
        WebPushService.showNotification(item.title, {
          body: item.message,
          tag: item.id,
        });
      } catch (err) {
        console.error('Error handling SSE notification', err);
      }
    };

    es.onerror = () => {
      // Reconnection handled automatically by browser EventSource
    };

    return () => {
      es.close();
      eventSourceRef.current = null;
    };
  }, [user]);

  const requestPushPermission = async () => {
    const permission = await WebPushService.requestPermission();
    setPushStatus(permission);
    if (permission === 'granted') {
      toast.success('Đã kích hoạt thông báo!', {
        description: 'Bạn sẽ nhận được thông báo ngay khi có người gửi thiệp.',
      });
    }
  };

  const markAsRead = async (id: string) => {
    try {
      await api.markNotificationRead(id);
      setNotifications((prev) =>
        prev.map((n) => (n.id === id ? { ...n, isRead: true } : n))
      );
      setUnreadCount((prev) => Math.max(0, prev - 1));
    } catch (e) {
      console.error(e);
    }
  };

  const markAllAsRead = async () => {
    try {
      await api.markAllNotificationsRead();
      setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
      setUnreadCount(0);
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <NotificationContext.Provider
      value={{
        notifications,
        unreadCount,
        loading,
        markAsRead,
        markAllAsRead,
        requestPushPermission,
        pushStatus,
        refreshNotifications,
      }}
    >
      {children}
    </NotificationContext.Provider>
  );
}

export function useNotifications() {
  const context = useContext(NotificationContext);
  if (!context) {
    throw new Error('useNotifications must be used within NotificationProvider');
  }
  return context;
}

