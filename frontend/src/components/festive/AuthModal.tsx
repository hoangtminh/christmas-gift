'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import {
  X,
  Lock,
  Mail,
  User,
  Sparkles,
  KeyRound,
  ArrowLeft,
  RefreshCw,
  CheckCircle2,
} from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { api } from '@/lib/api';
import {
  ButtonSnowCap,
  HangingBauble,
  HangingStocking,
} from './FestiveSnowDecor';
import { toast } from 'sonner';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  defaultTab?: 'login' | 'register';
}

export function AuthModal({ isOpen, onClose, defaultTab = 'login' }: AuthModalProps) {
  const router = useRouter();
  const { login, register, verifyOtp, resendOtp, loginWithGoogle } = useAuth();
  const [tab, setTab] = useState<'login' | 'register'>(defaultTab);
  const [step, setStep] = useState<'form' | 'otp' | 'gmail-prompt'>('form');

  // Form states
  const [loginInput, setLoginInput] = useState('');
  const [password, setPassword] = useState('');
  const [email, setEmail] = useState('');
  const [username, setUsername] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [loading, setLoading] = useState(false);

  // 6-digit OTP states
  const [otpDigits, setOtpDigits] = useState<string[]>(['', '', '', '', '', '']);
  const [resendCooldown, setResendCooldown] = useState(0);
  const otpRefs = useRef<Array<HTMLInputElement | null>>([]);

  // Gmail via Supabase quick prompt states (when Google OAuth client ID is not configured on Supabase cloud)
  const [gmailAddress, setGmailAddress] = useState('');
  const [gmailName, setGmailName] = useState('');

  // Escape key dismissal
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  // Sync defaultTab when modal opens
  useEffect(() => {
    if (isOpen) {
      setTab(defaultTab);
      setStep('form');
    }
  }, [isOpen, defaultTab]);

  // Cooldown timer for OTP resend
  useEffect(() => {
    if (resendCooldown <= 0) return;
    const timer = setInterval(() => {
      setResendCooldown((prev) => Math.max(0, prev - 1));
    }, 1000);
    return () => clearInterval(timer);
  }, [resendCooldown]);

  if (!isOpen) return null;

  const handleOtpChange = (index: number, val: string) => {
    const digit = val.replace(/\D/g, '').slice(-1);
    const next = [...otpDigits];
    next[index] = digit;
    setOtpDigits(next);

    if (digit && index < 5) {
      otpRefs.current[index + 1]?.focus();
    }
  };

  const handleOtpKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !otpDigits[index] && index > 0) {
      otpRefs.current[index - 1]?.focus();
    }
  };

  const handleOtpPaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6);
    if (!pasted) return;
    const next = ['', '', '', '', '', ''];
    for (let i = 0; i < 6; i++) {
      next[i] = pasted[i] || '';
    }
    setOtpDigits(next);
    const focusIdx = Math.min(5, pasted.length);
    otpRefs.current[focusIdx]?.focus();
  };

  const handleSubmitForm = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      if (tab === 'login') {
        const res = await login({ login: loginInput, password });
        toast.success('Đăng nhập thành công! 🎄', {
          description: 'Chào mừng bạn quay lại mùa lễ hội ấm áp.',
        });
        const targetSlug = res?.tree?.slug || res?.user?.personalTreeSlug || res?.user?.username;
        if (targetSlug) {
          router.push(`/tree/${targetSlug}`);
        }
        onClose();
      } else {
        const res = await register({
          email,
          username,
          displayName: displayName || username,
          password,
        });

        if (res?.requiresOtp) {
          setOtpDigits(['', '', '', '', '', '']);
          setResendCooldown(60);
          setStep('otp');
          toast.success('Đã gửi mã xác thực OTP về Email! 📧', {
            description: `Vui lòng mở hộp thư ${email} để lấy mã xác thực 6 chữ số.`,
          });
          setTimeout(() => otpRefs.current[0]?.focus(), 100);
        } else {
          toast.success('Đăng ký tài khoản thành công! 🎁');
          const targetSlug = res?.tree?.slug || res?.user?.personalTreeSlug || res?.user?.username;
          if (targetSlug) {
            router.push(`/tree/${targetSlug}`);
          }
          onClose();
        }
      }
    } catch (err: any) {
      const msg = err.message || 'Thao tác thất bại';
      toast.error(msg);
      // Nếu tài khoản đang chờ OTP mà người dùng thử đăng nhập, chuyển sang bước nhập OTP
      if (tab === 'login' && msg.includes('OTP') && loginInput.includes('@')) {
        setEmail(loginInput);
        setStep('otp');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    const code = otpDigits.join('');
    if (code.length !== 6) {
      toast.error('Vui lòng nhập đủ 6 chữ số mã OTP từ email');
      return;
    }

    setLoading(true);
    try {
      const res = await verifyOtp(email, code);
      toast.success('Xác thực OTP & Đăng ký thành công! 🎄', {
        description: 'Cây thông Giáng Sinh của bạn đã sẵn sàng!',
      });
      const targetSlug = res?.tree?.slug || res?.user?.personalTreeSlug || res?.user?.username;
      if (targetSlug) {
        router.push(`/tree/${targetSlug}`);
      }
      onClose();
    } catch (err: any) {
      toast.error(err.message || 'Mã OTP không chính xác. Vui lòng kiểm tra lại email.');
    } finally {
      setLoading(false);
    }
  };

  const handleResendOtp = async () => {
    if (resendCooldown > 0 || loading) return;
    setLoading(true);
    try {
      await resendOtp(email);
      setOtpDigits(['', '', '', '', '', '']);
      setResendCooldown(60);
      toast.success('Đã gửi lại mã OTP mới qua Email! 🔄', {
        description: `Vui lòng kiểm tra hộp thư ${email}.`,
      });
      setTimeout(() => otpRefs.current[0]?.focus(), 100);
    } catch (err: any) {
      toast.error(err.message || 'Không thể gửi lại mã OTP');
    } finally {
      setLoading(false);
    }
  };

  /**
   * Bấm nút "Tiếp tục với Gmail (Supabase)"
   * - Nếu Google OAuth đã bật trên Supabase Dashboard -> Chuyển hướng sang trang Google OAuth của Supabase
   * - Nếu môi trường local chưa gắn Google Client ID trên Supabase -> Mở bảng chọn tài khoản Gmail thông qua Supabase Admin Auth
   */
  const handleGoogleButtonClick = async () => {
    setLoading(true);
    try {
      if (typeof window !== 'undefined') {
        sessionStorage.setItem('supabase_oauth_initiated', 'true');
      }
      const redirectTo = typeof window !== 'undefined' ? window.location.origin : 'http://localhost:3000';
      const info = await api.getSupabaseGoogleUrl(redirectTo);

      if (info.providerConfigured && info.url) {
        window.location.href = info.url;
        return;
      }

      // Mở giao diện chọn/nhập Gmail đồng bộ trực tiếp với Supabase Auth
      setStep('gmail-prompt');
    } catch {
      setStep('gmail-prompt');
    } finally {
      setLoading(false);
    }
  };

  const handleConfirmGmailSupabase = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanGmail = gmailAddress.trim().toLowerCase();
    if (!cleanGmail || !cleanGmail.includes('@')) {
      toast.error('Vui lòng nhập địa chỉ Gmail hợp lệ');
      return;
    }

    setLoading(true);
    try {
      const res = await loginWithGoogle({
        email: cleanGmail,
        displayName: gmailName.trim() || cleanGmail.split('@')[0],
      });
      toast.success('Đăng nhập bằng Gmail (Supabase) thành công! 🎄', {
        description: `Xin chào ${res.user?.displayName || cleanGmail}`,
      });
      const targetSlug = res?.tree?.slug || res?.user?.personalTreeSlug || res?.user?.username;
      if (targetSlug) {
        router.push(`/tree/${targetSlug}`);
      }
      onClose();
    } catch (err: any) {
      toast.error(err.message || 'Đăng nhập Gmail thất bại');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-modal-heading"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#040A16]/85 overflow-y-auto animate-fade-in"
    >
      <div className="relative w-full max-w-md bg-[#0e2240] border border-[#EED6BB]/30 rounded-xl shadow-2xl p-6 overflow-visible text-[#EED6BB]">
        <ButtonSnowCap variant="icicle" ornament="holly" />
        <HangingStocking size="md" delay="0.2s" className="hidden sm:block absolute top-full right-6" />
        <HangingBauble size="md" color="#F8AD1E" delay="0.5s" className="hidden sm:block absolute top-full left-6" />

        {/* Clipped Decorative Warm Glows using Palette Colors */}
        <div aria-hidden="true" className="absolute inset-0 overflow-hidden rounded-xl pointer-events-none">
          <div className="absolute -top-12 -right-12 w-44 h-44 bg-[#B11E31]/25 rounded-full blur-3xl" />
          <div className="absolute -bottom-12 -left-12 w-44 h-44 bg-[#166138]/35 rounded-full blur-3xl" />
        </div>

        {/* Close Button */}
        <button
          type="button"
          onClick={onClose}
          aria-label="Đóng cửa sổ tài khoản"
          className="absolute top-3 right-3 min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl text-[#EED6BB]/80 hover:text-[#EED6BB] hover:bg-white/10 transition cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        {/* ================================================================= */}
        {/* STEP 1: LOGIN / REGISTER FORM                                     */}
        {/* ================================================================= */}
        {step === 'form' && (
          <>
            {/* Header */}
            <div className="text-center mb-5">
              <div className="inline-flex items-center justify-center w-12 h-12 rounded-lg bg-[#B11E31]/25 text-[#F8AD1E] mb-2.5 border border-[#EED6BB]/25 shadow-lg">
                <Sparkles className="w-6 h-6" />
              </div>
              <h2 id="auth-modal-heading" className="font-jewelry text-2xl tracking-wider text-[#EED6BB]">
                {tab === 'login' ? 'ĐĂNG NHẬP' : 'TẠO TÀI KHOẢN'}
              </h2>
              <p className="font-quicksand text-xs text-[#EED6BB]/80 mt-1">
                {tab === 'login'
                  ? 'Đăng nhập bằng tài khoản hoặc Google'
                  : 'Tạo tài khoản và nhận mã xác thực qua Email'}
              </p>
            </div>

            {/* Tabs */}
            <div className="flex p-1 mb-4 bg-[#166138]/40 rounded-xl border border-[#EED6BB]/20 text-xs font-baloo font-bold">
              <button
                type="button"
                onClick={() => setTab('login')}
                className={`flex-1 py-2 rounded-lg transition cursor-pointer ${
                  tab === 'login'
                    ? 'bg-[#B11E31] text-[#EED6BB] shadow-md'
                    : 'text-[#EED6BB]/70 hover:text-[#EED6BB]'
                }`}
              >
                Đăng Nhập
              </button>
              <button
                type="button"
                onClick={() => setTab('register')}
                className={`flex-1 py-2 rounded-lg transition cursor-pointer ${
                  tab === 'register'
                    ? 'bg-[#B11E31] text-[#EED6BB] shadow-md'
                    : 'text-[#EED6BB]/70 hover:text-[#EED6BB]'
                }`}
              >
                Đăng Ký
              </button>
            </div>

            {/* Google / Gmail via Supabase Button */}
            <button
              type="button"
              onClick={handleGoogleButtonClick}
              disabled={loading}
              className="w-full py-2.5 px-4 rounded-xl bg-white hover:bg-[#EED6BB] text-slate-900 font-baloo font-bold text-sm flex items-center justify-center gap-2.5 shadow-lg border border-[#EED6BB]/40 transition active:scale-95 cursor-pointer mb-4"
            >
              {/* Google G Official Multi-color SVG */}
              <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24">
                <path
                  fill="#EA4335"
                  d="M12 5c1.6 0 3 .6 4.1 1.7l3.1-3.1C17.3 1.8 14.8 1 12 1 7.4 1 3.5 3.6 1.6 7.4l3.7 2.8C6.2 7.2 8.9 5 12 5z"
                />
                <path
                  fill="#4285F4"
                  d="M23.5 12.3c0-.8-.1-1.6-.2-2.3H12v4.5h6.5c-.3 1.5-1.1 2.8-2.4 3.6l3.7 2.9c2.2-2 3.7-5 3.7-8.7z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.3 14.8c-.2-.8-.4-1.8-.4-2.8s.2-2 .4-2.8L1.6 6.4C.6 8.4 0 10.6 0 12s.6 3.6 1.6 5.6l3.7-2.8z"
                />
                <path
                  fill="#34A853"
                  d="M12 23c3.2 0 6-1.1 8-3l-3.7-2.9c-1.1.7-2.5 1.2-4.3 1.2-3.1 0-5.8-2.1-6.7-5l-3.7 2.8C3.5 20.4 7.4 23 12 23z"
                />
              </svg>
              <span>Tiếp tục với Google</span>
            </button>

            {/* Divider */}
            <div className="relative flex items-center justify-center mb-4">
              <div className="border-t border-[#EED6BB]/20 w-full" />
              <span className="bg-[#0e2240] px-3 text-[11px] font-quicksand text-[#EED6BB]/65 whitespace-nowrap">
                hoặc dùng mật khẩu
              </span>
              <div className="border-t border-[#EED6BB]/20 w-full" />
            </div>

            {/* Password Login / Register Form */}
            <form onSubmit={handleSubmitForm} className="space-y-3">
              {tab === 'login' ? (
                <>
                  <div>
                    <label className="block text-xs font-baloo font-bold text-[#EED6BB] mb-1">
                      Email hoặc Username
                    </label>
                    <div className="relative">
                      <User className="w-4 h-4 text-[#F8AD1E] absolute left-3 top-3" />
                      <input
                        type="text"
                        required
                        value={loginInput}
                        onChange={(e) => setLoginInput(e.target.value)}
                        placeholder="VD: alice@gmail.com hoặc alice"
                        className="w-full pl-9 pr-3.5 py-2 rounded-xl bg-[#166138]/35 border border-[#EED6BB]/25 text-[#EED6BB] placeholder-[#EED6BB]/40 text-base sm:text-sm focus:outline-none focus:border-[#F8AD1E] transition"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-baloo font-bold text-[#EED6BB] mb-1">
                      Mật khẩu
                    </label>
                    <div className="relative">
                      <Lock className="w-4 h-4 text-[#F8AD1E] absolute left-3 top-3" />
                      <input
                        type="password"
                        required
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="••••••••"
                        className="w-full pl-9 pr-3.5 py-2 rounded-xl bg-[#166138]/35 border border-[#EED6BB]/25 text-[#EED6BB] placeholder-[#EED6BB]/40 text-base sm:text-sm focus:outline-none focus:border-[#F8AD1E] transition"
                      />
                    </div>
                  </div>
                </>
              ) : (
                <>
                  <div>
                    <label className="block text-xs font-baloo font-bold text-[#EED6BB] mb-1">
                      Địa chỉ Email (Nhận mã xác thực)
                    </label>
                    <div className="relative">
                      <Mail className="w-4 h-4 text-[#F8AD1E] absolute left-3 top-2.5" />
                      <input
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="ban@gmail.com"
                        className="w-full pl-9 pr-3.5 py-2 rounded-xl bg-[#166138]/35 border border-[#EED6BB]/25 text-[#EED6BB] placeholder-[#EED6BB]/40 text-base sm:text-sm focus:outline-none focus:border-[#F8AD1E] transition"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <label className="block text-xs font-baloo font-bold text-[#EED6BB]">
                          Tên người dùng
                        </label>
                        <span className="text-[11px] text-[#EED6BB]/60">{username.length}/30</span>
                      </div>
                      <div className="relative">
                        <User className="w-4 h-4 text-[#F8AD1E] absolute left-3 top-2.5" />
                        <input
                          type="text"
                          required
                          maxLength={30}
                          value={username}
                          onChange={(e) => setUsername(e.target.value.slice(0, 30))}
                          placeholder="alice-noel"
                          className="w-full pl-9 pr-3 py-2 rounded-xl bg-[#166138]/35 border border-[#EED6BB]/25 text-[#EED6BB] placeholder-[#EED6BB]/40 text-base sm:text-sm focus:outline-none focus:border-[#F8AD1E] transition"
                        />
                      </div>
                    </div>

                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <label className="block text-xs font-baloo font-bold text-[#EED6BB]">
                          Tên hiển thị
                        </label>
                        <span className="text-[11px] text-[#EED6BB]/60">{displayName.length}/30</span>
                      </div>
                      <input
                        type="text"
                        required
                        maxLength={30}
                        value={displayName}
                        onChange={(e) => setDisplayName(e.target.value.slice(0, 30))}
                        placeholder="Alice Mùa Đông"
                        className="w-full px-3 py-2 rounded-xl bg-[#166138]/35 border border-[#EED6BB]/25 text-[#EED6BB] placeholder-[#EED6BB]/40 text-base sm:text-sm focus:outline-none focus:border-[#F8AD1E] transition"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-baloo font-bold text-[#EED6BB] mb-1">
                      Mật khẩu
                    </label>
                    <div className="relative">
                      <Lock className="w-4 h-4 text-[#F8AD1E] absolute left-3 top-2.5" />
                      <input
                        type="password"
                        required
                        minLength={6}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="Tối thiểu 6 ký tự"
                        className="w-full pl-9 pr-3.5 py-2 rounded-xl bg-[#166138]/35 border border-[#EED6BB]/25 text-[#EED6BB] placeholder-[#EED6BB]/40 text-base sm:text-sm focus:outline-none focus:border-[#F8AD1E] transition"
                      />
                    </div>
                  </div>
                </>
              )}

              <button
                type="submit"
                disabled={loading}
                className="relative w-full mt-3 py-2.5 rounded-lg min-h-[44px] bg-gradient-to-b from-[#B11E31] to-[#941828] hover:brightness-110 text-[#EED6BB] hover:border-[#F8AD1E]/75 font-baloo font-extrabold text-sm tracking-wide shadow-lg border border-[#EED6BB]/35 transition disabled:opacity-50 cursor-pointer"
              >
                <ButtonSnowCap variant="puffy" ornament="holly" />
                {loading
                  ? 'Đang xử lý...'
                  : tab === 'login'
                  ? 'Đăng Nhập Ngay'
                  : 'Gửi Mã Xác Thực Qua Email'}
              </button>
            </form>
          </>
        )}

        {/* ================================================================= */}
        {/* STEP 2: 6-DIGIT EMAIL OTP VERIFICATION                            */}
        {/* ================================================================= */}
        {step === 'otp' && (
          <div>
            <button
              type="button"
              onClick={() => setStep('form')}
              className="inline-flex items-center gap-1.5 text-xs font-baloo font-bold text-[#F8AD1E] hover:underline mb-3 cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Quay lại chỉnh sửa Email</span>
            </button>

            <div className="text-center mb-5">
              <div className="inline-flex items-center justify-center w-12 h-12 rounded-lg bg-[#166138] text-[#F8AD1E] mb-2.5 border border-[#EED6BB]/30 shadow-lg">
                <KeyRound className="w-6 h-6" />
              </div>
              <h2 id="auth-modal-heading" className="font-jewelry text-2xl tracking-wider text-[#EED6BB]">
                XÁC THỰC EMAIL
              </h2>
              <p className="font-quicksand text-xs text-[#EED6BB]/85 mt-1">
                Nhập mã <strong className="text-[#FDE68A]">6 chữ số</strong> vừa được gửi tới hộp thư:
              </p>
              <p className="font-baloo font-bold text-sm text-[#F8AD1E] mt-0.5">{email}</p>
            </div>

            {/* Hướng dẫn nhận mã OTP qua Email */}
            <div className="mb-4 p-3.5 rounded-xl bg-[#166138]/60 border border-[#EED6BB]/25 flex items-start gap-2.5 text-xs text-[#EED6BB]">
              <Mail className="w-4 h-4 text-[#F8AD1E] shrink-0 mt-0.5" />
              <div className="text-left">
                <p className="font-baloo font-bold text-[#F8AD1E]">Mã xác thực đã được gửi tới email của bạn</p>
                <p className="font-quicksand text-[11px] text-[#EED6BB]/90 mt-0.5 leading-relaxed">
                  Vui lòng mở ứng dụng hộp thư của <strong>{email}</strong> (kiểm tra cả mục Hộp thư đến và Spam/Quảng cáo) để lấy mã xác thực 6 chữ số.
                </p>
              </div>
            </div>

            <form onSubmit={handleVerifyOtp} className="space-y-4">
              {/* 6-Digit Input Boxes */}
              <div className="flex items-center justify-center gap-2 sm:gap-2.5">
                {otpDigits.map((digit, idx) => (
                  <input
                    key={idx}
                    ref={(el) => {
                      otpRefs.current[idx] = el;
                    }}
                    type="text"
                    inputMode="numeric"
                    maxLength={1}
                    value={digit}
                    onChange={(e) => handleOtpChange(idx, e.target.value)}
                    onKeyDown={(e) => handleOtpKeyDown(idx, e)}
                    onPaste={handleOtpPaste}
                    className="w-11 h-12 sm:w-12 sm:h-14 rounded-xl bg-[#166138]/50 border-2 border-[#EED6BB]/35 focus:border-[#F8AD1E] text-center font-baloo font-extrabold text-xl text-[#EED6BB] focus:outline-none shadow-inner transition"
                  />
                ))}
              </div>

              <button
                type="submit"
                disabled={loading || otpDigits.join('').length !== 6}
                className="relative w-full py-2.5 rounded-lg min-h-[44px] bg-gradient-to-b from-[#B11E31] to-[#941828] hover:brightness-110 text-[#EED6BB] hover:border-[#F8AD1E]/75 font-baloo font-extrabold text-sm tracking-wide shadow-lg border border-[#EED6BB]/35 transition disabled:opacity-50 flex items-center justify-center gap-2 cursor-pointer"
              >
                <ButtonSnowCap variant="puffy" ornament="holly" />
                <CheckCircle2 className="w-4 h-4" />
                <span>{loading ? 'Đang xác thực...' : 'Xác Nhận Mã OTP & Hoàn Tất'}</span>
              </button>
            </form>

            {/* Resend OTP Footer */}
            <div className="mt-4 text-center">
              <button
                type="button"
                disabled={resendCooldown > 0 || loading}
                onClick={handleResendOtp}
                className="inline-flex items-center gap-1.5 text-xs font-baloo font-bold text-[#EED6BB]/80 hover:text-[#F8AD1E] disabled:opacity-50 transition cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>
                  {resendCooldown > 0
                    ? `Gửi lại mã OTP sau ${resendCooldown}s`
                    : 'Chưa nhận được email? Gửi lại mã OTP'}
                </span>
              </button>
            </div>
          </div>
        )}

        {/* ================================================================= */}
        {/* STEP 3: SUPABASE GMAIL FAST SIGN-IN                               */}
        {/* ================================================================= */}
        {step === 'gmail-prompt' && (
          <div>
            <button
              type="button"
              onClick={() => setStep('form')}
              className="inline-flex items-center gap-1.5 text-xs font-baloo font-bold text-[#F8AD1E] hover:underline mb-3 cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Quay lại</span>
            </button>

            <div className="text-center mb-5">
              <div className="inline-flex items-center justify-center w-12 h-12 rounded-lg bg-white text-slate-900 mb-2.5 border border-[#EED6BB]/40 shadow-lg">
                <svg className="w-6 h-6" viewBox="0 0 24 24">
                  <path
                    fill="#EA4335"
                    d="M12 5c1.6 0 3 .6 4.1 1.7l3.1-3.1C17.3 1.8 14.8 1 12 1 7.4 1 3.5 3.6 1.6 7.4l3.7 2.8C6.2 7.2 8.9 5 12 5z"
                  />
                  <path
                    fill="#4285F4"
                    d="M23.5 12.3c0-.8-.1-1.6-.2-2.3H12v4.5h6.5c-.3 1.5-1.1 2.8-2.4 3.6l3.7 2.9c2.2-2 3.7-5 3.7-8.7z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.3 14.8c-.2-.8-.4-1.8-.4-2.8s.2-2 .4-2.8L1.6 6.4C.6 8.4 0 10.6 0 12s.6 3.6 1.6 5.6l3.7-2.8z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 23c3.2 0 6-1.1 8-3l-3.7-2.9c-1.1.7-2.5 1.2-4.3 1.2-3.1 0-5.8-2.1-6.7-5l-3.7 2.8C3.5 20.4 7.4 23 12 23z"
                  />
                </svg>
              </div>
              <h2 id="auth-modal-heading" className="font-jewelry text-2xl tracking-wider text-[#EED6BB]">
                ĐĂNG NHẬP GMAIL
              </h2>
              <p className="font-quicksand text-xs text-[#EED6BB]/80 mt-1">
                Liên kết nhanh tài khoản Google để quản lý cây thông của bạn
              </p>
            </div>

            <form onSubmit={handleConfirmGmailSupabase} className="space-y-3.5">
              <div>
                <label className="block text-xs font-baloo font-bold text-[#EED6BB] mb-1">
                  Địa chỉ Gmail của bạn
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-[#F8AD1E] absolute left-3 top-2.5" />
                  <input
                    type="email"
                    required
                    value={gmailAddress}
                    onChange={(e) => setGmailAddress(e.target.value)}
                    placeholder="tenban@gmail.com"
                    className="w-full pl-9 pr-3.5 py-2 rounded-xl bg-[#166138]/40 border border-[#EED6BB]/30 text-[#EED6BB] placeholder-[#EED6BB]/45 text-base sm:text-sm focus:outline-none focus:border-[#F8AD1E] transition"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-baloo font-bold text-[#EED6BB] mb-1">
                  Tên hiển thị trên Cây Thông (Tùy chọn)
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-[#F8AD1E] absolute left-3 top-2.5" />
                  <input
                    type="text"
                    value={gmailName}
                    onChange={(e) => setGmailName(e.target.value)}
                    placeholder="VD: Minh Anh Noel"
                    className="w-full pl-9 pr-3.5 py-2 rounded-xl bg-[#166138]/40 border border-[#EED6BB]/30 text-[#EED6BB] placeholder-[#EED6BB]/45 text-base sm:text-sm focus:outline-none focus:border-[#F8AD1E] transition"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="relative w-full py-2.5 rounded-lg min-h-[44px] bg-gradient-to-b from-[#B11E31] to-[#941828] hover:brightness-110 text-[#EED6BB] hover:border-[#F8AD1E]/75 font-baloo font-extrabold text-sm tracking-wide shadow-lg border border-[#EED6BB]/35 transition disabled:opacity-50 cursor-pointer"
              >
                <ButtonSnowCap variant="puffy" ornament="holly" />
                {loading ? 'Đang kết nối Google...' : 'Tiếp Tục Với Gmail Này'}
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}
