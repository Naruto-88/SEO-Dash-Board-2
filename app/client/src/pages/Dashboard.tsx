import { useQuery } from '@tanstack/react-query';
import { useEffect, useMemo, useState } from 'react';
import LineTimeSeries from '../components/Charts/LineTimeSeries';
import TopEventsBar from '../components/Charts/TopEventsBar';
import GSCTopQueriesTable from '../components/Tables/GSCTopQueriesTable';
import GA4TopPagesTable from '../components/Tables/GA4TopPagesTable';
import ExportButtons from '../components/Export/ExportButtons';

const API_BASE = import.meta.env.VITE_API_BASE || 'http://localhost:4000';

async function fetcher<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, { credentials: 'include', ...init });
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

export default function Dashboard() {
  const [dateRange, setDateRange] = useState<'7d' | '30d' | '90d'>('30d');
  const [ga4Property, setGa4Property] = useState<string>('');
  const [gscSite, setGscSite] = useState<string>('');

  const auth = useQuery({
    queryKey: ['auth'],
    queryFn: () => fetcher<{ connected: boolean; email?: string }>('/api/auth/status'),
  });

  const properties = useQuery({
    queryKey: ['ga4/properties'],
    queryFn: () => fetcher<{ properties: { id: string; displayName?: string }[] }>('/api/ga4/properties'),
    enabled: !!auth.data?.connected,
  });

  const sites = useQuery({
    queryKey: ['gsc/sites'],
    queryFn: () => fetcher<{ sites: { siteUrl: string }[] }>('/api/gsc/sites'),
    enabled: !!auth.data?.connected,
  });

  useEffect(() => {
    if (properties.data?.properties?.[0]?.id && !ga4Property) {
      setGa4Property(properties.data.properties[0].id);
    }
  }, [properties.data, ga4Property]);

  useEffect(() => {
    if (sites.data?.sites?.[0]?.siteUrl && !gscSite) {
      setGscSite(sites.data.sites[0].siteUrl);
    }
  }, [sites.data, gscSite]);

  const { startDate, endDate } = useMemo(() => {
    const end = new Date();
    const start = new Date();
    const days = dateRange === '7d' ? 7 : dateRange === '30d' ? 30 : 90;
    start.setDate(end.getDate() - (days - 1));
    const fmt = (d: Date) => d.toISOString().slice(0, 10);
    return { startDate: fmt(start), endDate: fmt(end) };
  }, [dateRange]);

  const ga4Metrics = useQuery({
    queryKey: ['ga4/metrics', ga4Property, startDate, endDate],
    queryFn: () =>
      fetcher<{ series: any[]; totals: any }>(
        `/api/ga4/metrics?propertyId=${ga4Property}&startDate=${startDate}&endDate=${endDate}`
      ),
    enabled: !!auth.data?.connected && !!ga4Property,
  });

  const ga4TopEvents = useQuery({
    queryKey: ['ga4/top-events', ga4Property, startDate, endDate],
    queryFn: () => fetcher<{ events: any[] }>(`/api/ga4/top-events?propertyId=${ga4Property}&startDate=${startDate}&endDate=${endDate}&limit=10`),
    enabled: !!auth.data?.connected && !!ga4Property,
  });

  const ga4TopPages = useQuery({
    queryKey: ['ga4/top-pages', ga4Property, startDate, endDate],
    queryFn: () => fetcher<{ pages: any[] }>(`/api/ga4/top-pages?propertyId=${ga4Property}&startDate=${startDate}&endDate=${endDate}&limit=50`),
    enabled: !!auth.data?.connected && !!ga4Property,
  });

  const gscOverview = useQuery({
    queryKey: ['gsc/overview', gscSite, startDate, endDate],
    queryFn: () => fetcher(`/api/gsc/overview?siteUrl=${encodeURIComponent(gscSite)}&startDate=${startDate}&endDate=${endDate}`),
    enabled: !!auth.data?.connected && !!gscSite,
  });

  const gscTopQueries = useQuery({
    queryKey: ['gsc/top-queries', gscSite, startDate, endDate],
    queryFn: () => fetcher<{ queries: any[] }>(`/api/gsc/top-queries?siteUrl=${encodeURIComponent(gscSite)}&startDate=${startDate}&endDate=${endDate}&limit=50`),
    enabled: !!auth.data?.connected && !!gscSite,
  });

  const gscTopPages = useQuery({
    queryKey: ['gsc/top-pages', gscSite, startDate, endDate],
    queryFn: () => fetcher<{ pages: any[] }>(`/api/gsc/top-pages?siteUrl=${encodeURIComponent(gscSite)}&startDate=${startDate}&endDate=${endDate}&limit=50`),
    enabled: !!auth.data?.connected && !!gscSite,
  });

  if (auth.isLoading) return <div className="p-6">Loading...</div>;
  if (!auth.data?.connected)
    return (
      <div className="h-full flex items-center justify-center p-8">
        <div className="max-w-md w-full text-center space-y-4">
          <h1 className="text-2xl font-semibold">Connect Google</h1>
          <p className="text-sm text-gray-500">Sign in to access GA4 and GSC data.</p>
          <button
            className="inline-block px-4 py-2 bg-blue-600 text-white rounded"
            onClick={async () => {
              const res = await fetcher<{ url: string }>(`/api/auth/google/url`);
              window.location.href = res.url;
            }}
          >
            Sign in with Google
          </button>
        </div>
      </div>
    );

  return (
    <div className="p-4 space-y-4" id="dashboard-root">
      <header className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold">SEO Analytics Dashboard</h1>
          <p className="text-xs text-gray-500">Signed in as {auth.data?.email}</p>
        </div>
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            await fetcher('/api/auth/logout', { method: 'POST' });
            window.location.reload();
          }}
        >
          <button className="px-3 py-1.5 text-sm bg-gray-200 dark:bg-gray-800 rounded">Logout</button>
        </form>
      </header>

      <div className="sticky top-0 bg-white/80 backdrop-blur dark:bg-gray-950/80 p-3 rounded border dark:border-gray-800 flex flex-wrap gap-3">
        <select className="px-2 py-1 border rounded" value={dateRange} onChange={(e) => setDateRange(e.target.value as any)}>
          <option value="7d">Last 7d</option>
          <option value="30d">Last 30d</option>
          <option value="90d">Last 90d</option>
        </select>

        <select className="px-2 py-1 border rounded" value={ga4Property} onChange={(e) => setGa4Property(e.target.value)}>
          {properties.data?.properties?.map((p) => (
            <option key={p.id} value={p.id}>
              {p.displayName || p.id}
            </option>
          ))}
        </select>

        <select className="px-2 py-1 border rounded" value={gscSite} onChange={(e) => setGscSite(e.target.value)}>
          {sites.data?.sites?.map((s) => (
            <option key={s.siteUrl} value={s.siteUrl}>
              {s.siteUrl}
            </option>
          ))}
        </select>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        <Kpi title="Users" value={ga4Metrics.data?.totals?.totalUsers} />
        <Kpi title="Sessions" value={ga4Metrics.data?.totals?.sessions} />
        <Kpi title="Conversions" value={ga4Metrics.data?.totals?.conversions} />
        <Kpi title="Avg Session Duration" value={formatSeconds(ga4Metrics.data?.totals?.averageSessionDuration)} />
        <Kpi title="Bounce Rate" value={formatPercent(ga4Metrics.data?.totals?.bounceRate)} />
        <Kpi title="Impressions" value={gscOverview.data?.totals?.impressions} />
        <Kpi title="Clicks" value={gscOverview.data?.totals?.clicks} />
        <Kpi title="CTR" value={formatPercent(gscOverview.data?.totals?.ctr)} />
        <Kpi title="Avg Position" value={Number(gscOverview.data?.totals?.position || 0).toFixed(2)} />
      </div>

      <LineTimeSeries
        data={(ga4Metrics.data?.series || []).map((r: any, i: number) => ({
          date: r.date,
          users: r.totalUsers,
          impressions: (gscOverview.data?.series || [])[i]?.impressions,
        }))}
        showUsers={true}
        showImpressions={true}
      />

      <TopEventsBar data={ga4TopEvents.data?.events || []} />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
        <GSCTopQueriesTable rows={gscTopQueries.data?.queries || []} />
        <GA4TopPagesTable rows={ga4TopPages.data?.pages || []} />
      </div>

      <ExportButtons
        dashboardSelector="#dashboard-root"
        filenameBase={`report_${startDate}_${endDate}`}
        exportData={{
          ga4: {
            series: ga4Metrics.data?.series || [],
            pages: ga4TopPages.data?.pages || [],
            events: ga4TopEvents.data?.events || [],
          },
          gsc: {
            series: gscOverview.data?.series || [],
            queries: gscTopQueries.data?.queries || [],
            pages: gscTopPages.data?.pages || [],
          },
        }}
      />
    </div>
  );
}

function Kpi({ title, value }: { title: string; value: any }) {
  return (
    <div className="p-3 rounded border dark:border-gray-800">
      <div className="text-xs text-gray-500">{title}</div>
      <div className="text-lg font-semibold">{value ?? '-'}</div>
    </div>
  );
}

function formatPercent(n?: number) {
  if (typeof n !== 'number' || Number.isNaN(n)) return '-';
  return `${(n * 100).toFixed(2)}%`;
}
function formatSeconds(n?: number) {
  if (typeof n !== 'number' || Number.isNaN(n)) return '-';
  const m = Math.floor(n / 60);
  const s = Math.floor(n % 60);
  return `${m}m ${s}s`;
}

