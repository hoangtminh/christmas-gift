import { Injectable, ExecutionContext, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy, AuthGuard } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { Request } from 'express';
import { getJwtSecret, isJwtPayloadRevoked } from './jwt-secrets';

const bearerOrCookieExtractor = (req: Request): string | null => {
  const bearer = ExtractJwt.fromAuthHeaderAsBearerToken()(req);
  if (bearer) {
    return bearer;
  }
  if (req && req.cookies && req.cookies.access_token) {
    return req.cookies.access_token;
  }
  return null;
};

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor() {
    super({
      jwtFromRequest: bearerOrCookieExtractor,
      ignoreExpiration: false,
      secretOrKeyProvider: (_req: Request, _rawJwtToken: any, done: (err: any, secret?: string) => void) => {
        try {
          done(null, getJwtSecret());
        } catch (err) {
          done(err);
        }
      },
      algorithms: ['HS256'],
    });
  }

  async validate(payload: any) {
    if (!payload?.sub || isJwtPayloadRevoked(payload)) {
      throw new UnauthorizedException('Phiên đăng nhập không hợp lệ hoặc đã đăng xuất');
    }
    return { id: payload.sub, email: payload.email, username: payload.username };
  }
}

@Injectable()
export class JwtAuthGuard extends AuthGuard('jwt') {
  handleRequest(err: any, user: any, info: any, context: ExecutionContext) {
    if (err || !user) {
      throw err || new UnauthorizedException('Vui lòng đăng nhập để thực hiện chức năng này');
    }
    return user;
  }
}

@Injectable()
export class OptionalJwtAuthGuard extends AuthGuard('jwt') {
  handleRequest(err: any, user: any) {
    return user || null;
  }
}

