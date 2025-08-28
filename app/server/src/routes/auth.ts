import { Router } from 'express';
import { getAuthUrl, handleOAuthCallback, getAuthStatus, logout } from '../auth/googleOAuth';

const router = Router();

router.get('/google/url', async (_req, res, next) => {
  try {
    const url = await getAuthUrl();
    res.json({ url });
  } catch (err) {
    next(err);
  }
});

router.get('/google/callback', async (req, res, next) => {
  try {
    const code = String(req.query.code || '');
    await handleOAuthCallback(req, code);
    res.redirect((process.env.CLIENT_ORIGIN || 'http://localhost:5173') + '/');
  } catch (err) {
    next(err);
  }
});

router.get('/status', async (req, res, next) => {
  try {
    const status = await getAuthStatus(req);
    res.json(status);
  } catch (err) {
    next(err);
  }
});

router.post('/logout', async (req, res, next) => {
  try {
    await logout(req);
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

export default router;

