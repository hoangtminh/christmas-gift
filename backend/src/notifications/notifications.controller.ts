import { Controller, Get, Patch, Param, UseGuards, Req, Sse, MessageEvent, UnauthorizedException, Query } from '@nestjs/common';
import { Observable } from 'rxjs';
import { JwtService } from '@nestjs/jwt';
import { NotificationsService } from './notifications.service';
import { JwtAuthGuard } from '../auth/jwt.strategy';
import { getJwtSecret, isJwtPayloadRevoked } from '../auth/jwt-secrets';

@Controller('api/notifications')
export class NotificationsController {
  constructor(
    private readonly notificationsService: NotificationsService,
    private readonly jwtService: JwtService,
  ) {}

  @UseGuards(JwtAuthGuard)
  @Get()
  async getNotifications(@Req() req: any) {
    return this.notificationsService.getUserNotifications(req.user.id);
  }

  @UseGuards(JwtAuthGuard)
  @Patch(':id/read')
  async markAsRead(@Param('id') id: string, @Req() req: any) {
    return this.notificationsService.markAsRead(id, req.user.id);
  }

  @UseGuards(JwtAuthGuard)
  @Patch('read-all')
  async markAllAsRead(@Req() req: any) {
    return this.notificationsService.markAllAsRead(req.user.id);
  }

  @Sse('stream')
  stream(@Req() req: any, @Query('token') queryToken?: string): Observable<MessageEvent> {
    let userId: string | null = null;
    const secret = getJwtSecret();

    // 1. Prefer explicit Authorization header
    if (req.headers?.authorization) {
      try {
        const token = req.headers.authorization.replace(/^Bearer\s+/i, '');
        const payload = this.jwtService.verify(token, { secret, algorithms: ['HS256'] });
        if (!isJwtPayloadRevoked(payload)) {
          userId = payload.sub;
        }
      } catch (e) {}
    }

    // 2. Fallback to HttpOnly cookie
    if (!userId && req.cookies?.access_token) {
      try {
        const payload = this.jwtService.verify(req.cookies.access_token, { secret, algorithms: ['HS256'] });
        if (!isJwtPayloadRevoked(payload)) {
          userId = payload.sub;
        }
      } catch (e) {}
    }

    // 3. Fallback to queryToken if provided
    if (!userId && queryToken) {
      try {
        const payload = this.jwtService.verify(queryToken, { secret, algorithms: ['HS256'] });
        if (!isJwtPayloadRevoked(payload)) {
          userId = payload.sub;
        }
      } catch (e) {}
    }

    if (!userId) {
      throw new UnauthorizedException('Xác thực SSE thất bại: Vui lòng đăng nhập');
    }

    return this.notificationsService.getSseStream(userId) as Observable<MessageEvent>;
  }
}

