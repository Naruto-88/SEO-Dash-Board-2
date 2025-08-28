import { Router } from 'express';
import { z } from 'zod';
import { getAuthedClient } from '../auth/googleOAuth';
import { google } from 'googleapis';

const router = Router();

router.get('/sites', async (req, res, next) => {
  try {
    const auth = await getAuthedClient(req);
    const webmasters = google.webmasters({ version: 'v3', auth });
    const resp = await webmasters.sites.list({});
    const sites = (resp.data.siteEntry || [])
      .filter((s) => s.permissionLevel !== 'siteUnverifiedUser')
      .map((s) => ({ siteUrl: s.siteUrl }));
    res.json({ sites });
  } catch (err) {
    next(err);
  }
});

const RangeSchema = z.object({
  siteUrl: z.string().min(1),
  startDate: z.string().regex(/\d{4}-\d{2}-\d{2}/),
  endDate: z.string().regex(/\d{4}-\d{2}-\d{2}/),
});

router.get('/overview', async (req, res, next) => {
  try {
    const { siteUrl, startDate, endDate } = RangeSchema.parse(req.query);
    const auth = await getAuthedClient(req);
    const webmasters = google.webmasters({ version: 'v3', auth });

    const resp = await webmasters.searchanalytics.query({
      siteUrl,
      requestBody: {
        startDate,
        endDate,
        dimensions: ['date'],
      },
    });
    const rows = resp.data.rows || [];
    const series = rows.map((r) => ({
      date: r.keys?.[0] || '',
      clicks: Number(r.clicks || 0),
      impressions: Number(r.impressions || 0),
      ctr: Number(r.ctr || 0),
      position: Number(r.position || 0),
    }));
    const totals = series.reduce(
      (acc, s) => {
        acc.clicks += s.clicks;
        acc.impressions += s.impressions;
        acc.positionSum += s.position;
        return acc;
      },
      { clicks: 0, impressions: 0, positionSum: 0 }
    );
    const avgPosition = series.length ? totals.positionSum / series.length : 0;
    const ctr = totals.impressions ? totals.clicks / totals.impressions : 0;
    res.json({
      series,
      totals: {
        clicks: totals.clicks,
        impressions: totals.impressions,
        ctr,
        position: avgPosition,
      },
    });
  } catch (err) {
    next(err);
  }
});

const ListSchema = RangeSchema.extend({ limit: z.string().optional() });

router.get('/top-queries', async (req, res, next) => {
  try {
    const { siteUrl, startDate, endDate, limit } = ListSchema.parse(req.query);
    const auth = await getAuthedClient(req);
    const webmasters = google.webmasters({ version: 'v3', auth });
    const resp = await webmasters.searchanalytics.query({
      siteUrl,
      requestBody: {
        startDate,
        endDate,
        dimensions: ['query'],
        rowLimit: Number(limit || 50),
        orderBy: [{ field: 'clicks', descending: true }],
      },
    });
    const rows = resp.data.rows || [];
    const queries = rows.map((r) => ({
      query: r.keys?.[0] || '',
      clicks: Number(r.clicks || 0),
      impressions: Number(r.impressions || 0),
      ctr: Number(r.ctr || 0),
      position: Number(r.position || 0),
    }));
    res.json({ queries });
  } catch (err) {
    next(err);
  }
});

router.get('/top-pages', async (req, res, next) => {
  try {
    const { siteUrl, startDate, endDate, limit } = ListSchema.parse(req.query);
    const auth = await getAuthedClient(req);
    const webmasters = google.webmasters({ version: 'v3', auth });
    const resp = await webmasters.searchanalytics.query({
      siteUrl,
      requestBody: {
        startDate,
        endDate,
        dimensions: ['page'],
        rowLimit: Number(limit || 50),
        orderBy: [{ field: 'clicks', descending: true }],
      },
    });
    const rows = resp.data.rows || [];
    const pages = rows.map((r) => ({
      page: r.keys?.[0] || '',
      clicks: Number(r.clicks || 0),
      impressions: Number(r.impressions || 0),
      ctr: Number(r.ctr || 0),
      position: Number(r.position || 0),
    }));
    res.json({ pages });
  } catch (err) {
    next(err);
  }
});

export default router;

