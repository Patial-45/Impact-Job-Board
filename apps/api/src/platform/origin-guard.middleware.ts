import type { Request, Response, NextFunction } from 'express';

const normalizeOrigin = (value: string): string => value.trim().replace(/\/+$/, '');

export class OriginGuardMiddleware {
  private readonly allowedOrigins: Set<string>;

  constructor(webUrls: string | string[]) {
    const list = Array.isArray(webUrls) ? webUrls : [webUrls];
    this.allowedOrigins = new Set(list.map(normalizeOrigin).filter(Boolean));
  }

  use = (req: Request, res: Response, next: NextFunction) => {
    if (['GET', 'HEAD', 'OPTIONS'].includes(req.method)) return next();
    const origin = req.header('origin');
    if (origin && !this.allowedOrigins.has(normalizeOrigin(origin))) {
      return res.status(403).json({
        code: 'FORBIDDEN_ORIGIN',
        message: 'Origin is not allowed',
      });
    }
    next();
  };
}
