import {
  Injectable,
  ConflictException,
  UnauthorizedException,
  BadRequestException,
  Logger,
} from '@nestjs/common';
import { JwtService, JwtSignOptions } from '@nestjs/jwt';
import * as bcrypt from 'bcryptjs';
import * as crypto from 'crypto';
import * as nodemailer from 'nodemailer';
import { User } from '../entities/user.entity';
import { Tree } from '../entities/tree.entity';
import { SupabaseService } from '../storage/supabase.service';
import {
  RegisterDto,
  LoginDto,
  VerifyOtpDto,
  ResendOtpDto,
  SupabaseOAuthDto,
} from './auth.dto';
import {
  getJwtSecret,
  getJwtRefreshSecret,
  setActiveUserSession,
  revokeUserSessions,
} from './jwt-secrets';

interface PendingRegistration {
  email: string;
  username: string;
  passwordHash: string;
  displayName: string;
  otp: string;
  expiresAt: number;
  lastSentAt: number;
  attempts: number;
}

const MAX_PENDING_REGISTRATIONS = 1000;
const OTP_RESEND_COOLDOWN_MS = 30_000;
const MAX_OTP_VERIFY_ATTEMPTS = 5;

function escapeHtml(input: string): string {
  return String(input || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function sha256Hex(input: string): string {
  return crypto.createHash('sha256').update(input).digest('hex');
}

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);
  private mailTransporter: nodemailer.Transporter | null = null;
  private pendingRegistrations = new Map<string, PendingRegistration>();

  constructor(
    private readonly supabaseService: SupabaseService,
    private readonly jwtService: JwtService,
  ) {
    const smtpHost = process.env.SMTP_HOST;
    const smtpUser = process.env.SMTP_USER;
    const smtpPass = process.env.SMTP_PASS;
    if (smtpHost && smtpUser && smtpPass) {
      try {
        this.mailTransporter = nodemailer.createTransport({
          host: smtpHost,
          port: Number(process.env.SMTP_PORT || 465),
          secure: process.env.SMTP_SECURE !== 'false',
          auth: {
            user: smtpUser.trim(),
            pass: smtpPass.trim(),
          },
        });
        this.logger.log(`📧 SMTP Mailer configured with account: ${smtpUser.trim()}`);
      } catch (err: any) {
        this.logger.warn(`Failed to initialize SMTP Mailer: ${err.message}`);
      }
    }
  }

  private prunePendingRegistrations() {
    const now = Date.now();
    for (const [key, entry] of this.pendingRegistrations.entries()) {
      if (now > entry.expiresAt) {
        this.pendingRegistrations.delete(key);
      }
    }
    while (this.pendingRegistrations.size >= MAX_PENDING_REGISTRATIONS) {
      const oldestKey = this.pendingRegistrations.keys().next().value;
      if (!oldestKey) break;
      this.pendingRegistrations.delete(oldestKey);
    }
  }

  private async findExistingUserByEmailOrUsername(email: string, username: string) {
    const { data: byEmail } = await this.supabaseService.users
      .select('id, email, username')
      .eq('email', email)
      .maybeSingle();
    if (byEmail) return byEmail;

    const { data: byUsername } = await this.supabaseService.users
      .select('id, email, username')
      .eq('username', username)
      .maybeSingle();
    return byUsername || null;
  }

  /**
   * Bước 1 Đăng ký: Tạo mã OTP 6 chữ số & gửi về Email (chưa tạo User vào database)
   */
  async registerRequestOtp(dto: RegisterDto) {
    const cleanEmail = dto.email.toLowerCase().trim();
    const cleanUsername = dto.username.toLowerCase().trim();

    this.prunePendingRegistrations();

    const existingPending = this.pendingRegistrations.get(cleanEmail);
    if (existingPending && Date.now() < existingPending.expiresAt) {
      throw new ConflictException(
        'Email này đang chờ xác thực OTP. Vui lòng kiểm tra hộp thư hoặc sử dụng tính năng gửi lại mã OTP.',
      );
    }

    const existing = await this.findExistingUserByEmailOrUsername(cleanEmail, cleanUsername);

    if (existing) {
      if (existing.email?.toLowerCase() === cleanEmail) {
        throw new ConflictException('Email này đã được đăng ký tài khoản');
      }
      throw new ConflictException('Username này đã có người sử dụng');
    }

    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(dto.password, salt);

    // Sinh mã OTP 6 chữ số ngẫu nhiên an toàn mật mã
    const otp = crypto.randomInt(100000, 1000000).toString();
    const now = Date.now();
    const expiresAt = now + 10 * 60 * 1000; // Hết hạn sau 10 phút

    this.pendingRegistrations.set(cleanEmail, {
      email: cleanEmail,
      username: cleanUsername,
      passwordHash,
      displayName: dto.displayName?.trim() || cleanUsername,
      otp,
      expiresAt,
      lastSentAt: now,
      attempts: 0,
    });

    const deliveryInfo = await this.dispatchEmailOtp(cleanEmail, otp, dto.displayName || cleanUsername);

    if (!deliveryInfo.sent) {
      this.pendingRegistrations.delete(cleanEmail);
      throw new BadRequestException(
        'Không thể gửi mã xác thực tới email này. Vui lòng kiểm tra lại địa chỉ email hoặc thử lại sau.',
      );
    }

    this.logger.log(`📧 [OTP REGISTER] Sent 6-digit OTP to email: ${cleanEmail}`);

    return {
      requiresOtp: true,
      email: cleanEmail,
      expiresInSeconds: 600,
      supabaseSent: true,
      message: `Mã xác thực OTP 6 chữ số đã được gửi tới email ${cleanEmail}. Vui lòng mở hộp thư để lấy mã.`,
    };
  }

  /**
   * Bước 2 Đăng ký: Xác thực mã OTP 6 chữ số -> Tạo User chính thức trên Supabase & cấp JWT
   */
  async verifyRegisterOtp(dto: VerifyOtpDto) {
    const cleanEmail = dto.email.toLowerCase().trim();
    const cleanOtp = dto.otp.trim();

    const pending = this.pendingRegistrations.get(cleanEmail);
    if (!pending) {
      throw new BadRequestException('Không tìm thấy yêu cầu đăng ký cho email này hoặc mã OTP đã hết hạn.');
    }

    if (Date.now() > pending.expiresAt) {
      this.pendingRegistrations.delete(cleanEmail);
      throw new BadRequestException('Mã OTP đã hết hạn (quá 10 phút). Vui lòng bấm gửi lại mã mới.');
    }

    pending.attempts += 1;
    if (pending.attempts > MAX_OTP_VERIFY_ATTEMPTS) {
      this.pendingRegistrations.delete(cleanEmail);
      throw new BadRequestException('Bạn đã nhập sai mã OTP quá số lần quy định. Vui lòng yêu cầu gửi lại mã mới.');
    }

    let isOtpValid = pending.otp === cleanOtp;

    // Fallback xác thực qua Supabase Auth nếu người dùng kích hoạt link Supabase
    if (!isOtpValid) {
      try {
        const { data, error } = await this.supabaseService.client.auth.verifyOtp({
          email: cleanEmail,
          token: cleanOtp,
          type: 'email',
        });
        if (!error && data?.user) {
          isOtpValid = true;
        }
      } catch {}
    }

    if (!isOtpValid) {
      throw new BadRequestException('Mã xác thực OTP 6 chữ số không chính xác. Vui lòng kiểm tra lại.');
    }

    // Kiểm tra lại trùng lặp trước khi lưu DB Supabase (dùng truy vấn tham số hóa)
    const existing = await this.findExistingUserByEmailOrUsername(pending.email, pending.username);

    if (existing) {
      this.pendingRegistrations.delete(cleanEmail);
      throw new ConflictException('Tài khoản vừa được đăng ký bởi phiên khác.');
    }

    const { data: saved, error } = await this.supabaseService.users
      .insert({
        email: pending.email,
        username: pending.username,
        passwordHash: pending.passwordHash,
        displayName: pending.displayName,
        authProvider: 'email',
        emailVerified: true,
      })
      .select()
      .single();

    if (error || !saved) {
      this.logger.error(`Failed to insert user into Supabase: ${error?.message}`);
      throw new BadRequestException('Không thể tạo tài khoản trên Supabase: ' + (error?.message || ''));
    }

    this.pendingRegistrations.delete(cleanEmail);

    const tree = await this.ensureUserTree(saved);
    const tokens = await this.generateTokens(saved);
    await this.updateRefreshToken(saved.id, tokens.refreshToken);

    return {
      user: {
        ...this.formatUserResponse(saved),
        personalTreeSlug: tree.slug,
        personalTreeTitle: tree.title,
      },
      tree: {
        id: tree.id,
        slug: tree.slug,
        title: tree.title,
        treeStyle: tree.treeStyle,
      },
      ...tokens,
    };
  }

  /**
   * Gửi lại mã OTP 6 chữ số mới cho email đang chờ kích hoạt
   */
  async resendRegisterOtp(dto: ResendOtpDto) {
    const cleanEmail = dto.email.toLowerCase().trim();
    this.prunePendingRegistrations();
    const pending = this.pendingRegistrations.get(cleanEmail);

    if (!pending) {
      throw new BadRequestException('Không tìm thấy phiên đăng ký đang chờ cho email này. Vui lòng điền lại thông tin.');
    }

    const now = Date.now();
    if (now - pending.lastSentAt < OTP_RESEND_COOLDOWN_MS) {
      throw new BadRequestException('Vui lòng chờ 30 giây trước khi yêu cầu gửi lại mã OTP.');
    }

    const newOtp = crypto.randomInt(100000, 1000000).toString();
    pending.otp = newOtp;
    pending.expiresAt = now + 10 * 60 * 1000;
    pending.lastSentAt = now;
    pending.attempts = 0;
    this.pendingRegistrations.set(cleanEmail, pending);

    const deliveryInfo = await this.dispatchEmailOtp(cleanEmail, newOtp, pending.displayName);

    if (!deliveryInfo.sent) {
      throw new BadRequestException(
        'Không thể gửi lại mã xác thực tới email này. Vui lòng kiểm tra lại địa chỉ email hoặc thử lại sau.',
      );
    }

    this.logger.log(`🔄 [RESEND OTP] Sent new 6-digit OTP to email: ${cleanEmail}`);

    return {
      requiresOtp: true,
      email: cleanEmail,
      expiresInSeconds: 600,
      supabaseSent: true,
      message: `Đã gửi lại mã OTP 6 chữ số mới tới email ${cleanEmail}. Vui lòng mở hộp thư để lấy mã.`,
    };
  }

  /**
   * Đăng nhập bằng Email/Username + Mật khẩu
   */
  async login(dto: LoginDto) {
    const loginVal = String(dto.login || '').toLowerCase().trim();

    // Truy vấn tham số hóa riêng biệt thay vì nối chuỗi vào .or() để chống PostgREST Filter Injection
    const { data: byEmail } = await this.supabaseService.users
      .select('*')
      .eq('email', loginVal)
      .maybeSingle();
    const user =
      byEmail ??
      (
        await this.supabaseService.users
          .select('*')
          .eq('username', loginVal)
          .maybeSingle()
      ).data;

    if (!user) {
      const pending = this.pendingRegistrations.get(loginVal);
      if (pending) {
        throw new UnauthorizedException(
          'Tài khoản này chưa được kích hoạt. Vui lòng hoàn tất nhập mã OTP đã gửi về email để tạo tài khoản.',
        );
      }
      throw new UnauthorizedException('Tài khoản hoặc mật khẩu không chính xác');
    }

    if (!user.emailVerified) {
      throw new UnauthorizedException(
        'Tài khoản chưa được xác minh mã OTP. Vui lòng xác minh mã OTP gửi về email trước khi đăng nhập.',
      );
    }

    if (user.authProvider === 'google' && (!user.passwordHash || user.passwordHash.startsWith('supabase_google_'))) {
      throw new UnauthorizedException(
        'Tài khoản này được đăng ký bằng tài khoản Google. Vui lòng bấm nút "Đăng nhập với Google".',
      );
    }

    const isMatch = await bcrypt.compare(dto.password, user.passwordHash);
    if (!isMatch) {
      throw new UnauthorizedException('Tài khoản hoặc mật khẩu không chính xác');
    }

    const tree = await this.ensureUserTree(user);
    const tokens = await this.generateTokens(user);
    await this.updateRefreshToken(user.id, tokens.refreshToken);

    return {
      user: {
        ...this.formatUserResponse(user),
        personalTreeSlug: tree.slug,
        personalTreeTitle: tree.title,
      },
      tree: {
        id: tree.id,
        slug: tree.slug,
        title: tree.title,
        treeStyle: tree.treeStyle,
      },
      ...tokens,
    };
  }

  /**
   * Lấy URL OAuth Google qua Supabase (chỉ cho phép redirectTo thuộc FRONTEND_URL)
   */
  async getSupabaseGoogleOAuthUrl(redirectTo: string) {
    try {
      const allowedOrigins = (process.env.FRONTEND_URL || 'http://localhost:3000,http://127.0.0.1:3000')
        .split(',')
        .map((o) => o.trim())
        .filter(Boolean);
      const fallbackRedirect = allowedOrigins[0] || 'http://localhost:3000';
      let safeRedirect = fallbackRedirect;
      if (redirectTo) {
        try {
          const parsed = new URL(redirectTo);
          if (allowedOrigins.includes(parsed.origin)) {
            safeRedirect = parsed.toString();
          }
        } catch {}
      }

      const { data, error } = await this.supabaseService.client.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: safeRedirect,
          skipBrowserRedirect: true,
          queryParams: {
            access_type: 'offline',
            prompt: 'consent',
          },
        },
      });

      if (error || !data?.url) {
        return {
          providerConfigured: false,
          url: null,
          message: error?.message || 'Google OAuth chưa bật trên Supabase Dashboard',
        };
      }

      return {
        providerConfigured: true,
        url: data.url,
        supabaseAuthorizeUrl: data.url,
      };
    } catch (err: any) {
      return {
        providerConfigured: false,
        url: null,
        message: err.message,
      };
    }
  }

  /**
   * Đăng nhập / Đồng bộ tài khoản Google OAuth thông qua Supabase (bắt buộc xác thực accessToken)
   */
  async loginWithSupabaseGoogle(dto: SupabaseOAuthDto) {
    if (!dto?.accessToken || typeof dto.accessToken !== 'string' || !dto.accessToken.trim()) {
      throw new UnauthorizedException('Thiếu token xác thực Supabase Google');
    }

    const { data, error } = await this.supabaseService.client.auth.getUser(dto.accessToken.trim());
    const supaUser = data?.user as any;
    const providers: string[] = Array.isArray(supaUser?.app_metadata?.providers)
      ? supaUser.app_metadata.providers
      : supaUser?.app_metadata?.provider
        ? [supaUser.app_metadata.provider]
        : [];

    if (
      error ||
      !supaUser?.email ||
      !supaUser.email_confirmed_at ||
      !providers.includes('google')
    ) {
      throw new UnauthorizedException('Token xác thực Supabase Google không hợp lệ hoặc email chưa được xác minh');
    }

    const email = supaUser.email.toLowerCase().trim();
    const displayName =
      supaUser.user_metadata?.full_name ||
      supaUser.user_metadata?.name ||
      dto.displayName?.trim() ||
      email.split('@')[0];
    const rawAvatar =
      supaUser.user_metadata?.avatar_url ||
      supaUser.user_metadata?.picture ||
      dto.avatarUrl ||
      '';
    const avatarUrl = /^https?:\/\//i.test(rawAvatar) ? rawAvatar : '';

    // 2. Tìm hoặc khởi tạo User trong bảng users Supabase
    let { data: user } = await this.supabaseService.users
      .select('*')
      .eq('email', email)
      .maybeSingle();

    if (!user) {
      const baseUsername = email
        .split('@')[0]
        .replace(/[^a-zA-Z0-9_-]/g, '')
        .toLowerCase()
        .slice(0, 14) || 'noeluser';

      let uniqueUsername = baseUsername;
      let suffix = 1;
      while (
        (await this.supabaseService.users.select('id').eq('username', uniqueUsername).maybeSingle()).data
      ) {
        uniqueUsername = `${baseUsername}${Math.floor(100 + Math.random() * 900)}`;
        suffix++;
        if (suffix > 10) break;
      }

      const randomPass = await bcrypt.hash(`supabase_google_${Date.now()}_${Math.random()}`, 10);

      const { data: newUser, error } = await this.supabaseService.users
        .insert({
          email,
          username: uniqueUsername,
          passwordHash: randomPass,
          displayName: displayName || email.split('@')[0],
          avatarUrl:
            avatarUrl ||
            `https://ui-avatars.com/api/?name=${encodeURIComponent(
              displayName || email.split('@')[0],
            )}&background=B11E31&color=EED6BB&bold=true`,
          authProvider: 'google',
          emailVerified: true,
        })
        .select()
        .single();

      if (error || !newUser) {
        throw new BadRequestException('Không thể tạo tài khoản Google trên Supabase: ' + (error?.message || ''));
      }

      user = newUser;
      this.logger.log(`🎄 Created new Google/Supabase user: ${user.email} (@${user.username})`);
    } else {
      let updates: any = {};
      if (avatarUrl && !user.avatarUrl) updates.avatarUrl = avatarUrl;
      if (displayName && !user.displayName) updates.displayName = displayName;
      if (Object.keys(updates).length > 0) {
        const { data: updated } = await this.supabaseService.users
          .update(updates)
          .eq('id', user.id)
          .select()
          .single();
        if (updated) user = updated;
      }
    }

    const tree = await this.ensureUserTree(user);
    const tokens = await this.generateTokens(user);
    await this.updateRefreshToken(user.id, tokens.refreshToken);

    return {
      user: {
        ...this.formatUserResponse(user),
        personalTreeSlug: tree.slug,
        personalTreeTitle: tree.title,
      },
      tree: {
        id: tree.id,
        slug: tree.slug,
        title: tree.title,
        treeStyle: tree.treeStyle,
      },
      ...tokens,
    };
  }

  async refreshToken(refreshToken: string) {
    try {
      const payload = this.jwtService.verify(refreshToken, {
        secret: getJwtRefreshSecret(),
        algorithms: ['HS256'],
      });

      const { data: user } = await this.supabaseService.users
        .select('*')
        .eq('id', payload.sub)
        .maybeSingle();

      if (!user || !user.refreshTokenHash) {
        throw new UnauthorizedException('Phiên đăng nhập không hợp lệ');
      }

      // So sánh trên SHA-256 digest (64 hex chars < 72-byte giới hạn của bcryptjs) để bao phủ toàn bộ JWT
      const tokenDigest = sha256Hex(refreshToken);
      const isMatch = await bcrypt.compare(tokenDigest, user.refreshTokenHash);
      if (!isMatch) {
        throw new UnauthorizedException('Refresh token đã bị thu hồi');
      }

      const tokens = await this.generateTokens(user);
      await this.updateRefreshToken(user.id, tokens.refreshToken);

      return {
        user: this.formatUserResponse(user),
        ...tokens,
      };
    } catch {
      throw new UnauthorizedException('Refresh token không hợp lệ hoặc đã hết hạn');
    }
  }

  async logout(userId: string) {
    revokeUserSessions(userId);
    await this.supabaseService.users.update({ refreshTokenHash: null }).eq('id', userId);
    return { success: true, message: 'Đăng xuất thành công' };
  }

  async getMe(userId: string) {
    const { data: user } = await this.supabaseService.users
      .select('*, trees:trees(*)')
      .eq('id', userId)
      .maybeSingle();

    if (!user) {
      throw new UnauthorizedException('Người dùng không tồn tại');
    }
    const tree = await this.ensureUserTree(user);
    return {
      ...this.formatUserResponse(user),
      createdAt: user.createdAt,
      personalTreeSlug: tree.slug,
      personalTreeTitle: tree.title,
      trees: user.trees?.length ? user.trees : [tree],
    };
  }

  /**
   * Tự động khởi tạo cây thông cá nhân cho user trên Supabase
   */
  async ensureUserTree(user: User): Promise<Tree> {
    const { data: existing } = await this.supabaseService.trees
      .select('*')
      .eq('userId', user.id)
      .order('createdAt', { ascending: true })
      .limit(1)
      .maybeSingle();

    if (existing) {
      return existing;
    }

    const baseSlug = (user.username || 'user')
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9_-]/g, '') || `user${Math.floor(100 + Math.random() * 900)}`;

    let candidateSlug = baseSlug;
    let counter = 1;
    while (
      candidateSlug === 'community' ||
      (await this.supabaseService.trees.select('id').eq('slug', candidateSlug).maybeSingle()).data
    ) {
      candidateSlug = `${baseSlug}-${counter}`;
      counter++;
    }

    const rawTitle = `Cây của ${user.displayName || user.username || 'Bạn'}`;
    const defaultTitle = rawTitle.length > 30 ? rawTitle.slice(0, 30) : rawTitle;

    const { data: savedTree, error } = await this.supabaseService.trees
      .insert({
        userId: user.id,
        title: defaultTitle,
        slug: candidateSlug.length > 30 ? candidateSlug.slice(0, 30) : candidateSlug,
        treeStyle: 'glb-decorated-snow',
        starColor: '#FFD700',
        lightColor: '#EF4444',
        musicTrack: 'jingle-bells',
      })
      .select()
      .single();

    if (error || !savedTree) {
      this.logger.error(`Failed to ensure user tree on Supabase: ${error?.message}`);
      throw new BadRequestException('Không thể tạo cây thông cá nhân: ' + (error?.message || ''));
    }

    this.logger.log(
      `🎄 Tự động tạo cây cho user ${user.username}: slug=${savedTree.slug}, title="${savedTree.title}"`,
    );
    return savedTree;
  }

  private formatUserResponse(user: User) {
    return {
      id: user.id,
      email: user.email,
      username: user.username,
      displayName: user.displayName,
      avatarUrl: user.avatarUrl || null,
      authProvider: user.authProvider || 'local',
      emailVerified: user.emailVerified ?? true,
    };
  }

  private async generateTokens(user: User) {
    const sid = crypto.randomUUID();
    setActiveUserSession(user.id, sid);

    const payload = {
      sub: user.id,
      email: user.email,
      username: user.username,
      displayName: user.displayName || user.username || 'Khách Noel',
      avatarUrl: user.avatarUrl || null,
      sid,
      jti: crypto.randomUUID(),
    };
    const accessToken = this.jwtService.sign(payload, {
      secret: getJwtSecret(),
      expiresIn: (process.env.JWT_EXPIRES_IN || '30m') as JwtSignOptions['expiresIn'],
    });
    const refreshToken = this.jwtService.sign(
      { ...payload, jti: crypto.randomUUID() },
      {
        secret: getJwtRefreshSecret(),
        expiresIn: (process.env.JWT_REFRESH_EXPIRES_IN || '7d') as JwtSignOptions['expiresIn'],
      },
    );
    return { accessToken, refreshToken };
  }

  private async updateRefreshToken(userId: string, refreshToken: string) {
    const salt = await bcrypt.genSalt(10);
    const tokenDigest = sha256Hex(refreshToken);
    const hash = await bcrypt.hash(tokenDigest, salt);
    await this.supabaseService.users.update({ refreshTokenHash: hash }).eq('id', userId);
  }

  private async dispatchEmailOtp(
    email: string,
    otp: string,
    displayName: string,
  ): Promise<{ sent: boolean }> {
    const safeDisplayName = escapeHtml(displayName);
    const safeOtp = escapeHtml(otp);
    if (this.mailTransporter) {
      try {
        const fromAddr = process.env.SMTP_FROM || `"WishfulTree Noel 3D" <${process.env.SMTP_USER}>`;
        await this.mailTransporter.sendMail({
          from: fromAddr,
          to: email,
          subject: `[WishfulTree] Mã xác thực OTP Giáng Sinh 3D: ${safeOtp}`,
          html: `
            <div style="font-family: Arial, sans-serif; max-width: 520px; margin: 0 auto; background: #0e2240; color: #EED6BB; padding: 28px; border-radius: 20px; border: 2px solid #F8AD1E;">
              <h2 style="color: #F8AD1E; margin-top: 0; text-align: center;">🎄 WishfulTree - Cây Nguyện Ước 3D</h2>
              <p style="font-size: 15px; line-height: 1.6;">Xin chào <strong>${safeDisplayName}</strong>,</p>
              <p style="font-size: 14px; line-height: 1.6;">Cảm ơn bạn đã đăng ký tài khoản tại <strong>WishfulTree</strong>. Đây là mã xác thực OTP gồm 6 chữ số của bạn:</p>
              <div style="margin: 24px 0; padding: 16px; background: #166138; border: 2px dashed #F8AD1E; border-radius: 14px; text-align: center;">
                <span style="font-size: 32px; font-weight: bold; letter-spacing: 8px; color: #F8AD1E;">${safeOtp}</span>
              </div>
              <p style="font-size: 12px; color: #EED6BB; opacity: 0.8; text-align: center;">Mã xác thực có hiệu lực trong vòng 10 phút. Chúc bạn một mùa Giáng Sinh an lành và ấm áp! 🎅✨</p>
            </div>
          `,
        });
        this.logger.log(`✅ Sent 6-digit OTP email via SMTP to ${email}`);
        return { sent: true };
      } catch (err: any) {
        this.logger.warn(`SMTP Mail error: ${err.message}`);
      }
    }

    try {
      const { error } = await this.supabaseService.client.auth.signInWithOtp({
        email,
        options: { shouldCreateUser: false },
      });
      return { sent: !error };
    } catch {
      return { sent: false };
    }
  }
}
