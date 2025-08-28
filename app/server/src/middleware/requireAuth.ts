import { Request, Response, NextFunction } from 'express';

export function requireAuth(req: Request, res: Response, next: NextFunction) {
  const google = (req.session as any).google;
  if (!google?.tokens) {
    return res.status(401).json({ error: 'Not authenticated' });
  }
  next();
}

