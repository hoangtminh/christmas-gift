import {
  Controller,
  Post,
  Body,
  Get,
  Query,
  UseGuards,
  Req,
  Res,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { Response } from 'express';
import { AuthService } from './auth.service';
import {
  RegisterDto,
  LoginDto,
  RefreshTokenDto,
  VerifyOtpDto,
  ResendOtpDto,
  SupabaseOAuthDto,
} from './auth.dto';
import { JwtAuthGuard } from './jwt.strategy';

@Controller('api/auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  private setAuthCookie(res: Response, accessToken?: string) {
    if (!accessToken) return;
    res.cookie('access_token', accessToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 30 * 60 * 1000,
      path: '/',
    });
  }

  /**
   * Bước 1 Đăng ký: Nhận thông tin đăng ký & gửi mã OTP 6 chữ số về email
   */
  @Post('register')
  async register(@Body() dto: RegisterDto) {
    return this.authService.registerRequestOtp(dto);
  }

  /**
   * Bước 2 Đăng ký: Xác thực mã OTP 6 chữ số -> Hoàn tất tạo tài khoản & đăng nhập
   */
  @Post('verify-otp')
  @HttpCode(HttpStatus.OK)
  async verifyOtp(@Body() dto: VerifyOtpDto, @Res({ passthrough: true }) res: Response) {
    const result = await this.authService.verifyRegisterOtp(dto);
    this.setAuthCookie(res, result.accessToken);
    return result;
  }

  /**
   * Gửi lại mã OTP 6 chữ số về email
   */
  @Post('resend-otp')
  @HttpCode(HttpStatus.OK)
  async resendOtp(@Body() dto: ResendOtpDto) {
    return this.authService.resendRegisterOtp(dto);
  }

  /**
   * Đăng nhập bằng Email/Username + Mật khẩu
   */
  @Post('login')
  @HttpCode(HttpStatus.OK)
  async login(@Body() dto: LoginDto, @Res({ passthrough: true }) res: Response) {
    const result = await this.authService.login(dto);
    this.setAuthCookie(res, result.accessToken);
    return result;
  }

  /**
   * Lấy URL OAuth Google qua Supabase
   */
  @Get('supabase/google-url')
  async getSupabaseGoogleUrl(@Query('redirectTo') redirectTo?: string) {
    return this.authService.getSupabaseGoogleOAuthUrl(redirectTo || 'http://localhost:3000');
  }

  /**
   * Đăng nhập / Đồng bộ tài khoản Gmail thông qua Supabase
   */
  @Post('supabase/google')
  @HttpCode(HttpStatus.OK)
  async loginWithSupabaseGoogle(
    @Body() dto: SupabaseOAuthDto,
    @Res({ passthrough: true }) res: Response,
  ) {
    const result = await this.authService.loginWithSupabaseGoogle(dto);
    this.setAuthCookie(res, result.accessToken);
    return result;
  }

  @Post('refresh')
  @HttpCode(HttpStatus.OK)
  async refresh(@Body() dto: RefreshTokenDto, @Res({ passthrough: true }) res: Response) {
    const result = await this.authService.refreshToken(dto.refreshToken);
    this.setAuthCookie(res, result.accessToken);
    return result;
  }

  @UseGuards(JwtAuthGuard)
  @Post('logout')
  @HttpCode(HttpStatus.OK)
  async logout(@Req() req: any, @Res({ passthrough: true }) res: Response) {
    res.clearCookie('access_token', { path: '/' });
    return this.authService.logout(req.user.id);
  }

  @UseGuards(JwtAuthGuard)
  @Get('me')
  async getMe(@Req() req: any) {
    return this.authService.getMe(req.user.id);
  }
}
