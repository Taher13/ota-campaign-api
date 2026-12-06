import { NextFunction, Request, Response } from 'express';
import jwt from 'jsonwebtoken';

export interface Principal {
  sub: string;
  scope?: string;
}

export function requireAuth(secret: string) {
  return (req: Request, res: Response, next: NextFunction) => {
    const header = req.get('authorization') || '';
    const token = header.startsWith('Bearer ') ? header.slice(7) : '';
    if (!token) {
      res.status(401).json({ error: 'missing bearer token' });
      return;
    }
    try {
      const claims = jwt.verify(token, secret) as Principal;
      if (!claims.scope?.split(' ').includes('campaigns:write')) {
        res.status(403).json({ error: 'insufficient scope' });
        return;
      }
      res.locals.principal = claims;
      next();
    } catch {
      res.status(401).json({ error: 'invalid token' });
    }
  };
}
