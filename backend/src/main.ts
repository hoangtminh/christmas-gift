import * as dotenv from 'dotenv';
dotenv.config();

import { NestFactory } from '@nestjs/core';
import { ValidationPipe, Logger } from '@nestjs/common';
import cookieParser = require('cookie-parser');
import * as express from 'express';
import * as path from 'path';
import * as fs from 'fs';
import { AppModule } from './app.module';
import { assertProductionJwtSecrets } from './auth/jwt-secrets';

async function bootstrap() {
  const logger = new Logger('Bootstrap');
  assertProductionJwtSecrets();
  const app = await NestFactory.create(AppModule);

  // Trust single reverse proxy hop if configured behind Nginx/Caddy
  const httpAdapter = app.getHttpAdapter().getInstance();
  if (httpAdapter && typeof httpAdapter.set === 'function') {
    httpAdapter.set('trust proxy', process.env.TRUST_PROXY ? Number(process.env.TRUST_PROXY) || true : 1);
  }

  // Allow larger JSON payloads for wish cards containing composite 4-photo collages
  app.use(express.json({ limit: '10mb' }));
  app.use(express.urlencoded({ limit: '10mb', extended: true }));

  // Cookie parser for JWT in cookies
  app.use(cookieParser());

  // Static directory for uploaded images (local fallback or serving)
  const uploadsDir = path.resolve(process.cwd(), 'uploads');
  if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir, { recursive: true });
  }
  app.use(
    '/uploads',
    express.static(uploadsDir, {
      setHeaders: (res) => {
        res.setHeader('X-Content-Type-Options', 'nosniff');
      },
    }),
  );

  // Validation pipe
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
      forbidNonWhitelisted: false,
    }),
  );

  // Enable CORS restricted to configured FRONTEND_URL allowlist
  const configuredOrigins = (process.env.FRONTEND_URL || 'http://localhost:3000,http://127.0.0.1:3000')
    .split(',')
    .map((o) => o.trim())
    .filter(Boolean);

  app.enableCors({
    origin: (origin, callback) => {
      if (!origin || configuredOrigins.includes(origin)) {
        callback(null, true);
      } else {
        callback(null, false);
      }
    },
    credentials: true,
    methods: 'GET,HEAD,PUT,PATCH,POST,DELETE,OPTIONS',
    allowedHeaders: 'Content-Type,Accept,Authorization,X-Requested-With',
  });

  const port = process.env.PORT || 4000;
  await app.listen(port);
  logger.log(`🎄 Christmas Backend server running on: http://localhost:${port}`);
  logger.log(`🔔 SSE Notifications stream available at: http://localhost:${port}/api/notifications/stream`);
}

bootstrap();

