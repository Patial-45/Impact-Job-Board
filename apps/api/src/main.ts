import 'reflect-metadata';
import { config as loadEnv } from 'dotenv';
import { resolve } from 'node:path';
import cookieParser from 'cookie-parser';
import helmet from 'helmet';
import { NestFactory } from '@nestjs/core';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { AppModule } from './modules/app.module';
import { parseCorsOrigins, parseServerEnv } from '@executive-match/config';
import { HttpErrorFilter } from './platform/http-error.filter';
import { RequestContextMiddleware } from './platform/request-context.middleware';
import { OriginGuardMiddleware } from './platform/origin-guard.middleware';

async function bootstrap() {
  loadEnv({ path: resolve(process.cwd(), '../../.env') });
  const env = parseServerEnv(process.env);
  const allowedOrigins = parseCorsOrigins(env.WEB_URL, env.CORS_ORIGINS);

  const app = await NestFactory.create<NestExpressApplication>(AppModule, { rawBody: true });

  if (env.TRUST_PROXY) {
    // Respect X-Forwarded-* headers behind Railway, Render, Cloudflare, and Nginx proxies
    app.set('trust proxy', 1);
  }

  app.use(
    helmet({
      crossOriginEmbedderPolicy: false,
      crossOriginResourcePolicy: { policy: 'cross-origin' },
      referrerPolicy: { policy: 'strict-origin-when-cross-origin' },
      hsts: {
        maxAge: 31536000,
        includeSubDomains: true,
        preload: true,
      },
      frameguard: { action: 'deny' },
      noSniff: true,
    }),
  );
  app.use(cookieParser());
  app.use(new RequestContextMiddleware().use);
  app.use(new OriginGuardMiddleware(allowedOrigins).use);
  app.enableCors({
    origin: allowedOrigins,
    credentials: true,
  });
  app.setGlobalPrefix('api/v1');
  app.useGlobalFilters(new HttpErrorFilter());
  const config = new DocumentBuilder()
    .setTitle('Executive Match API')
    .setVersion('1.0')
    .addCookieAuth('em_session')
    .build();
  SwaggerModule.setup('api/docs', app, SwaggerModule.createDocument(app, config));
  await app.listen(env.API_PORT, '0.0.0.0');
}
void bootstrap();
