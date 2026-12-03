import { describe, expect, it, vi } from 'vitest';
import type { Request, Response } from 'express';
import { OriginGuardMiddleware } from './origin-guard.middleware';

function createMockRes() {
  const statusFn = vi.fn();
  const jsonFn = vi.fn();
  statusFn.mockReturnValue({ json: jsonFn });
  return {
    res: { status: statusFn } as unknown as Response,
    statusFn,
    jsonFn,
  };
}

describe('OriginGuardMiddleware', () => {
  const middleware = new OriginGuardMiddleware([
    'https://executivematch.com/',
    'https://www.executivematch.com',
    'https://executive-match.vercel.app',
  ]);

  it('allows state-changing requests from any configured origin', () => {
    const next = vi.fn();
    const { res } = createMockRes();
    const req = {
      method: 'POST',
      header: (name: string) => (name.toLowerCase() === 'origin' ? 'https://www.executivematch.com' : undefined),
    } as unknown as Request;

    middleware.use(req, res, next);
    expect(next).toHaveBeenCalledOnce();
  });

  it('rejects state-changing requests from untrusted browser origins with 403', () => {
    const next = vi.fn();
    const { res, statusFn, jsonFn } = createMockRes();
    const req = {
      method: 'POST',
      header: (name: string) => (name.toLowerCase() === 'origin' ? 'https://evil-site.example' : undefined),
    } as unknown as Request;

    middleware.use(req, res, next);
    expect(next).not.toHaveBeenCalled();
    expect(statusFn).toHaveBeenCalledWith(403);
    expect(jsonFn).toHaveBeenCalledWith({
      code: 'FORBIDDEN_ORIGIN',
      message: 'Origin is not allowed',
    });
  });

  it('allows safe GET requests regardless of origin', () => {
    const next = vi.fn();
    const { res } = createMockRes();
    const req = {
      method: 'GET',
      header: () => 'https://some-preview.example',
    } as unknown as Request;

    middleware.use(req, res, next);
    expect(next).toHaveBeenCalledOnce();
  });
});
