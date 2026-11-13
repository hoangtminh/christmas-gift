const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api';
export const API_ORIGIN = API_BASE_URL.replace(/\/api\/?$/, '');

class ApiClient {
  private getHeaders(): HeadersInit {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
    };
    if (typeof window !== 'undefined') {
      const token = localStorage.getItem('access_token');
      if (token) {
        headers['Authorization'] = `Bearer ${token}`;
      }
    }
    return headers;
  }

  async request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
    const url = `${API_BASE_URL}${endpoint}`;
    const headers = {
      ...this.getHeaders(),
      ...(options.headers || {}),
    };

    let res = await fetch(url, {
      ...options,
      headers,
      credentials: 'include', // sends cookies
    });

    // Handle token refresh if 401
    if (res.status === 401 && typeof window !== 'undefined') {
      const refreshToken = localStorage.getItem('refresh_token');
      if (refreshToken && !endpoint.includes('/auth/refresh')) {
        try {
          const refreshRes = await fetch(`${API_BASE_URL}/auth/refresh`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ refreshToken }),
            credentials: 'include',
          });
          if (refreshRes.ok) {
            const data = await refreshRes.json();
            if (data.accessToken) {
              localStorage.setItem('access_token', data.accessToken);
              if (data.refreshToken) {
                localStorage.setItem('refresh_token', data.refreshToken);
              }
              // Retry original request
              const newHeaders = {
                ...headers,
                Authorization: `Bearer ${data.accessToken}`,
              };
              res = await fetch(url, {
                ...options,
                headers: newHeaders,
                credentials: 'include',
              });
            }
          } else {
            localStorage.removeItem('access_token');
            localStorage.removeItem('refresh_token');
          }
        } catch (e) {
          localStorage.removeItem('access_token');
          localStorage.removeItem('refresh_token');
        }
      }
    }

    if (!res.ok) {
      let errorMsg = `HTTP error ${res.status}`;
      try {
        const errorJson = await res.json();
        errorMsg = errorJson.message || errorMsg;
      } catch (e) { }
      const err = new Error(errorMsg) as Error & { status?: number };
      err.status = res.status;
      throw err;
    }

    return res.json();
  }

  // Auth API
  async register(data: any) {
    return this.request<any>('/auth/register', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async verifyOtp(data: { email: string; otp: string }) {
    return this.request<any>('/auth/verify-otp', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async resendOtp(data: { email: string }) {
    return this.request<any>('/auth/resend-otp', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async login(data: any) {
    return this.request<any>('/auth/login', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async getSupabaseGoogleUrl(redirectTo?: string) {
    const q = redirectTo ? `?redirectTo=${encodeURIComponent(redirectTo)}` : '';
    return this.request<{
      providerConfigured: boolean;
      url: string | null;
      supabaseAuthorizeUrl?: string;
      message?: string;
    }>(`/auth/supabase/google-url${q}`);
  }

  async loginWithSupabaseGoogle(data: {
    accessToken?: string;
    email?: string;
    displayName?: string;
    avatarUrl?: string;
  }) {
    return this.request<any>('/auth/supabase/google', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async logout() {
    try {
      await this.request<any>('/auth/logout', { method: 'POST' });
    } finally {
      if (typeof window !== 'undefined') {
        localStorage.removeItem('access_token');
        localStorage.removeItem('refresh_token');
      }
    }
  }

  async getMe() {
    return this.request<any>('/auth/me');
  }

  // Trees API
  async getCommunityTree() {
    return this.request<any>('/trees/community');
  }

  async getTreeBySlug(slug: string) {
    return this.request<any>(`/trees/slug/${encodeURIComponent(slug)}`);
  }

  async getMyTrees() {
    return this.request<any>('/trees/my');
  }

  async createTree(data: any) {
    return this.request<any>('/trees', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async updateTree(id: string, data: any) {
    return this.request<any>(`/trees/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(data),
    });
  }

  // Wishes API
  async getWishes(treeId: string) {
    return this.request<any[]>(`/trees/${treeId}/wishes`);
  }

  async createWish(treeId: string, data: any) {
    return this.request<any>(`/trees/${treeId}/wishes`, {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async likeWish(wishId: string) {
    return this.request<any>(`/wishes/${wishId}/like`, {
      method: 'POST',
    });
  }

  async deleteWish(treeId: string, wishId: string) {
    return this.request<{ success: boolean }>(`/trees/${treeId}/wishes/${wishId}`, {
      method: 'DELETE',
    });
  }

  // Notifications API
  async getNotifications() {
    return this.request<{ list: any[]; unreadCount: number }>('/notifications');
  }

  async markNotificationRead(id: string) {
    return this.request<any>(`/notifications/${id}/read`, {
      method: 'PATCH',
    });
  }

  async markAllNotificationsRead() {
    return this.request<any>('/notifications/read-all', {
      method: 'PATCH',
    });
  }

  getNotificationStreamUrl(): string {
    return `${API_BASE_URL}/notifications/stream`;
  }

  // Multiplayer API
  async getTreeAccessMeta(treeId: string) {
    return this.request<{
      treeId: string;
      title: string;
      slug: string;
      isHost: boolean;
      canDecorate: boolean;
      isPrivate: boolean;
      privacyMode: 'open' | 'approval_required';
      maxPlayers: number;
      snowballModeEnabled: boolean;
      decoratorUserIds?: string[];
      bannedUserIds?: string[];
      accessCode?: string;
      requiresAccessCode: boolean;
    }>(`/multiplayer/tree/${treeId}/access-meta`);
  }

  async getTreeDecorations(treeId: string) {
    return this.request<any[]>(`/multiplayer/tree/${treeId}/decorations`);
  }

  async updateTreePermissions(
    treeId: string,
    data: { targetUserId?: string; allowed?: boolean; unbanUserId?: string },
  ) {
    return this.request<{
      success: boolean;
      decoratorUserIds: string[];
      bannedUserIds?: string[];
    }>(`/multiplayer/tree/${treeId}/permissions`, {
      method: 'PATCH',
      body: JSON.stringify(data),
    });
  }

  async updateTreeMultiplayerSettings(
    treeId: string,
    data: {
      privacyMode?: 'open' | 'approval_required';
      isPrivate?: boolean;
      accessCode?: string;
      maxPlayers?: number;
      snowballModeEnabled?: boolean;
    },
  ) {
    return this.request<{
      success: boolean;
      settings: any;
    }>(`/multiplayer/tree/${treeId}/settings`, {
      method: 'PATCH',
      body: JSON.stringify(data),
    });
  }
}

export const api = new ApiClient();

