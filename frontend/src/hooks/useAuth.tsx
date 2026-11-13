'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { api } from '@/lib/api';
import { toast } from 'sonner';

export interface User {
  id: string;
  email: string;
  username: string;
  displayName: string;
  avatarUrl?: string | null;
  authProvider?: string;
  emailVerified?: boolean;
  personalTreeSlug?: string;
  personalTreeTitle?: string;
  trees?: any[];
}

interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: (data: any) => Promise<any>;
  register: (data: any) => Promise<any>;
  verifyOtp: (email: string, otp: string) => Promise<any>;
  resendOtp: (email: string) => Promise<any>;
  loginWithGoogle: (data?: {
    accessToken?: string;
    email?: string;
    displayName?: string;
    avatarUrl?: string;
  }) => Promise<any>;
  logout: () => Promise<void>;
  refreshMe: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  const saveSession = (res: any) => {
    if (res?.accessToken) {
      localStorage.setItem('access_token', res.accessToken);
    }
    if (res?.refreshToken) {
      localStorage.setItem('refresh_token', res.refreshToken);
    }
    if (res?.user) {
      setUser(res.user);
    }
  };

  const refreshMe = async () => {
    try {
      const res = await api.getMe();
      setUser(res);
    } catch {
      setUser(null);
    } finally {
      setLoading(false);
    }
  };

  // Tự động kiểm tra callback từ Supabase Google OAuth (#access_token=... trên URL hash)
  useEffect(() => {
    const checkSupabaseHashCallback = async () => {
      if (typeof window !== 'undefined' && window.location.hash) {
        const hashParams = new URLSearchParams(window.location.hash.substring(1));
        const supaAccessToken = hashParams.get('access_token');
        if (supaAccessToken) {
          // Xóa hash ngay lập tức để không lưu token trên browser history
          window.history.replaceState(null, '', window.location.pathname + window.location.search);

          // Kiểm tra xem luồng OAuth có thực sự được khởi tạo từ trình duyệt này không
          // nhằm chống Login CSRF qua fragment injection
          const wasInitiated = sessionStorage.getItem('supabase_oauth_initiated');
          sessionStorage.removeItem('supabase_oauth_initiated');

          if (!wasInitiated) {
            console.warn('Bỏ qua access_token từ URL hash vì luồng OAuth chưa từng được khởi tạo từ phiên duyệt này.');
            await refreshMe();
            return;
          }

          try {
            const res = await api.loginWithSupabaseGoogle({ accessToken: supaAccessToken });
            saveSession(res);
            toast.success('Đăng nhập bằng Gmail (Supabase) thành công! 🎄', {
              description: `Chào mừng ${res.user?.displayName || res.user?.email}`,
            });
            const targetSlug = res?.tree?.slug || res?.user?.personalTreeSlug || res?.user?.username;
            if (targetSlug && typeof window !== 'undefined' && !window.location.pathname.startsWith('/tree/')) {
              window.location.href = `/tree/${targetSlug}`;
              return;
            }
            setLoading(false);
            return;
          } catch (err: any) {
            toast.error(err.message || 'Không thể xác thực phiên Google từ Supabase');
          }
        }
      }
      await refreshMe();
    };

    checkSupabaseHashCallback();
  }, []);

  const login = async (data: any) => {
    const res = await api.login(data);
    saveSession(res);
    return res;
  };

  /**
   * Bước 1 Đăng ký: Gửi thông tin & yêu cầu mã OTP 6 chữ số về email
   */
  const register = async (data: any) => {
    const res = await api.register(data);
    if (res?.accessToken && res?.user) {
      saveSession(res);
    }
    return res;
  };

  /**
   * Bước 2 Đăng ký: Xác thực mã OTP 6 chữ số -> Đăng nhập tự động
   */
  const verifyOtp = async (email: string, otp: string) => {
    const res = await api.verifyOtp({ email, otp });
    saveSession(res);
    return res;
  };

  const resendOtp = async (email: string) => {
    return api.resendOtp({ email });
  };

  const loginWithGoogle = async (data?: {
    accessToken?: string;
    email?: string;
    displayName?: string;
    avatarUrl?: string;
  }) => {
    const res = await api.loginWithSupabaseGoogle(data || {});
    saveSession(res);
    return res;
  };

  const logout = async () => {
    try {
      await api.logout();
    } catch {}
    setUser(null);
    if (typeof window !== 'undefined') {
      window.location.href = '/';
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        login,
        register,
        verifyOtp,
        resendOtp,
        loginWithGoogle,
        logout,
        refreshMe,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
