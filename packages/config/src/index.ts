import { z } from 'zod';

export const serverEnvSchema = z.object({
  DATABASE_URL: z.url(),
  AUTH_SECRET: z.string().min(32),
  WEB_URL: z.url().default('http://localhost:3000'),
  CORS_ORIGINS: z.string().optional(),
  COOKIE_DOMAIN: z.string().trim().optional(),
  COOKIE_SAME_SITE: z.enum(['lax', 'strict', 'none']).optional(),
  TRUST_PROXY: z.coerce.boolean().default(true),
  API_PORT: z.coerce.number().int().positive().default(4000),
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  REDIS_URL: z.url().optional(),
  GOOGLE_CLIENT_ID: z.string().optional(),
  GOOGLE_CLIENT_SECRET: z.string().optional(),
  OPENAI_API_KEY: z.string().optional(),
  ANTHROPIC_API_KEY: z.string().optional(),
  S3_ENDPOINT: z.string().optional(),
  S3_REGION: z.string().default('auto'),
  S3_BUCKET: z.string().optional(),
  S3_ACCESS_KEY: z.string().optional(),
  S3_SECRET_KEY: z.string().optional(),
  RESEND_API_KEY: z.string().optional(),
  SENTRY_DSN: z.string().optional(),
});

export type ServerEnv = z.infer<typeof serverEnvSchema>;
export const parseServerEnv = (env: NodeJS.ProcessEnv): ServerEnv => serverEnvSchema.parse(env);

const normalizeOrigin = (value: string): string => value.trim().replace(/\/+$/, '');

/**
 * Merges primary WEB_URL with optional comma-separated CORS_ORIGINS into a deduplicated list.
 */
export function parseCorsOrigins(webUrl: string, extraOrigins?: string): string[] {
  const seen = new Set<string>();
  const add = (candidate: string) => {
    const clean = normalizeOrigin(candidate);
    if (clean) seen.add(clean);
  };

  add(webUrl);
  if (extraOrigins) {
    for (const part of extraOrigins.split(',')) {
      add(part);
    }
  }
  return Array.from(seen);
}

export interface SessionCookieOptions {
  httpOnly: true;
  secure: boolean;
  sameSite: 'lax' | 'strict' | 'none';
  domain?: string;
  path: '/';
}

/**
 * Resolves secure HttpOnly session cookie attributes for localhost, shared subdomains,
 * and split cloud platform origins (e.g. *.vercel.app <-> *.up.railway.app).
 */
export function resolveSessionCookieOptions(env: NodeJS.ProcessEnv): SessionCookieOptions {
  const isProd = env.NODE_ENV === 'production';
  const cookieDomain = env.COOKIE_DOMAIN?.trim() || undefined;
  const webUrl = (env.WEB_URL || '').trim().toLowerCase();

  let sameSite: 'lax' | 'strict' | 'none' = 'lax';
  const explicit = env.COOKIE_SAME_SITE?.trim().toLowerCase();
  if (explicit === 'lax' || explicit === 'strict' || explicit === 'none') {
    sameSite = explicit;
  } else if (isProd && !cookieDomain && webUrl.startsWith('https://')) {
    // Split cloud domains (Vercel + Railway) require SameSite=None; Secure for credentialed fetch & SSE
    sameSite = 'none';
  }

  const secure = sameSite === 'none' ? true : isProd;

  return {
    httpOnly: true,
    secure,
    sameSite,
    ...(cookieDomain ? { domain: cookieDomain } : {}),
    path: '/',
  };
}
