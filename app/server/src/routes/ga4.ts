import { Router } from 'express';
import { z } from 'zod';
import { getAuthedClient } from '../auth/googleOAuth';
import { google } from 'googleapis';

const router = Router();

router.get('/properties', async (req, res, next) => {
  try {
    const auth = await getAuthedClient(req);
    const analyticsAdmin = google.analyticsadmin({ version: 'v1beta', auth });
    const resp = await analyticsAdmin.properties.list({ filter: 'parent:type\u003dACCOUNT' });
    const properties = (resp.data.properties || []).map((p) => ({ id: p.name?.split('/').pop(), displayName: p.displayName }));
    res.json({ properties });
  } catch (err) {
    next(err);
  }
});

const MetricsSchema = z.object({
  propertyId: z.string().min(1),
  startDate: z.string().regex(/\d{4}-\d{2}-\d{2}/),
  endDate: z.string().regex(/\d{4}-\d{2}-\d{2}/),
});

router.get('/metrics', async (req, res, next) => {
  try {
    const { propertyId, startDate, endDate } = MetricsSchema.parse(req.query);
    const auth = await getAuthedClient(req);
    const data = google.analyticsdata({ version: 'v1beta', auth });
    const report = await data.properties.runReport({
      property: `properties/${propertyId}`,
      requestBody: {
        dateRanges: [{ startDate, endDate }],
        dimensions: [{ name: 'date' }],
        metrics: [
          { name: 'totalUsers' },
          { name: 'sessions' },
          { name: 'conversions' },
          { name: 'eventCount' },
          { name: 'averageSessionDuration' },
          { name: 'bounceRate' },
        ],
      },
    });

    const rows = report.data.rows || [];
    const series = rows.map((r) => {
      const date = r.dimensionValues?.[0]?.value || '';
      const [totalUsers, sessions, conversions, eventCount, averageSessionDuration, bounceRate] = (r.metricValues || []).map((m) => Number(m.value || 0));
      return { date, totalUsers, sessions, conversions, eventCount, averageSessionDuration, bounceRate };
    });
    const totalsRow = report.data.totals?.[0]?.metricValues || [];
    const totals = {
      totalUsers: Number(totalsRow[0]?.value || 0),
      sessions: Number(totalsRow[1]?.value || 0),
      conversions: Number(totalsRow[2]?.value || 0),
      eventCount: Number(totalsRow[3]?.value || 0),
      averageSessionDuration: Number(totalsRow[4]?.value || 0),
      bounceRate: Number(totalsRow[5]?.value || 0),
    };
    res.json({ series, totals });
  } catch (err) {
    next(err);
  }
});

const DateRangeSchema = z.object({
  propertyId: z.string().min(1),
  startDate: z.string().regex(/\d{4}-\d{2}-\d{2}/),
  endDate: z.string().regex(/\d{4}-\d{2}-\d{2}/),
  limit: z.string().optional(),
});

router.get('/top-events', async (req, res, next) => {
  try {
    const { propertyId, startDate, endDate, limit } = DateRangeSchema.parse(req.query);
    const auth = await getAuthedClient(req);
    const data = google.analyticsdata({ version: 'v1beta', auth });
    const report = await data.properties.runReport({
      property: `properties/${propertyId}`,
      requestBody: {
        dateRanges: [{ startDate, endDate }],
        dimensions: [{ name: 'eventName' }],
        metrics: [{ name: 'eventCount' }],
        orderBys: [{ desc: true, metric: { metricName: 'eventCount' } }],
        limit: limit ? String(limit) : '10',
      },
    });
    const rows = report.data.rows || [];
    const events = rows.map((r) => ({
      eventName: r.dimensionValues?.[0]?.value || '',
      eventCount: Number(r.metricValues?.[0]?.value || 0),
    }));
    res.json({ events });
  } catch (err) {
    next(err);
  }
});

router.get('/top-pages', async (req, res, next) => {
  try {
    const { propertyId, startDate, endDate, limit } = DateRangeSchema.parse(req.query);
    const auth = await getAuthedClient(req);
    const data = google.analyticsdata({ version: 'v1beta', auth });
    const report = await data.properties.runReport({
      property: `properties/${propertyId}`,
      requestBody: {
        dateRanges: [{ startDate, endDate }],
        dimensions: [{ name: 'pagePathPlusQueryString' }, { name: 'pageTitle' }],
        metrics: [{ name: 'screenPageViews' }, { name: 'sessions' }, { name: 'conversions' }],
        orderBys: [{ desc: true, metric: { metricName: 'screenPageViews' } }],
        limit: limit ? String(limit) : '50',
      },
    });
    const rows = report.data.rows || [];
    const pages = rows.map((r) => ({
      path: r.dimensionValues?.[0]?.value || '',
      title: r.dimensionValues?.[1]?.value || '',
      views: Number(r.metricValues?.[0]?.value || 0),
      sessions: Number(r.metricValues?.[1]?.value || 0),
      conversions: Number(r.metricValues?.[2]?.value || 0),
    }));
    res.json({ pages });
  } catch (err) {
    next(err);
  }
});

export default router;

