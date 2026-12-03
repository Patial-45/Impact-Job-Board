import { describe, expect, it } from 'vitest';
import {
  parseCorsOrigins,
  parseServerEnv,
  resolveSessionCookieOptions,
} from './index';

describe('packages/config - Environment, CORS & Cookie Options', () => {
  it('validates minimal required server environment variables', () => {
    const parsed = parseServerEnv({
      DATABASE_URL: 'postgresql://postgres:postgres@localhost:5432/exec_match',
      AUTH_SECRET: 'a-very-secure-secret-key-at-least-32-chars',
    });
    expect(parsed.WEB_URL).toBe('http://localhost:3000');
    expect(parsed.API_PORT).toBe(4000);
    expect(parsed.TRUST_PROXY).toBe(true);
  });

  it('normalizes and deduplicates primary WEB_URL and CORS_ORIGINS', () => {
    const origins = parseCorsOrigins(
      'https://executivematch.com/',
      'https://www.executivematch.com/, https://executivematch.com, https://exec-preview.vercel.app',
    );
    expect(origins).toEqual([
      'https://executivematch.com',
      'https://www.executivematch.com',
      'https://exec-preview.vercel.app',
    ]);
  });

  it('uses SameSite=Lax without Secure in local development', () => {
    const opts = resolveSessionCookieOptions({
      NODE_ENV: 'development',
      WEB_URL: 'http://localhost:3000',
    });
    expect(opts).toEqual({
      httpOnly: true,
      secure: false,
      sameSite: 'lax',
      path: '/',
    });
  });

  it('auto-selects SameSite=None + Secure for split HTTPS cloud domains without COOKIE_DOMAIN', () => {
    const opts = resolveSessionCookieOptions({
      NODE_ENV: 'production',
      WEB_URL: 'https://executive-match.vercel.app',
    });
    expect(opts).toEqual({
      httpOnly: true,
      secure: true,
      sameSite: 'none',
      path: '/',
    });
  });

  it('uses SameSite=Lax + Secure + shared domain when COOKIE_DOMAIN is configured', () => {
    const opts = resolveSessionCookieOptions({
      NODE_ENV: 'production',
      WEB_URL: 'https://executivematch.com',
      COOKIE_DOMAIN: '.executivematch.com',
    });
    expect(opts).toEqual({
      httpOnly: true,
      secure: true,
      sameSite: 'lax',
      domain: '.executivematch.com',
      path: '/',
    });
  });
});
