import { useMemo, useState } from 'react';

type Row = { query: string; clicks: number; impressions: number; ctr: number; position: number };

export default function GSCTopQueriesTable({ rows }: { rows: Row[] }) {
  const [search, setSearch] = useState('');
  const [sortKey, setSortKey] = useState<keyof Row>('clicks');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc');

  const data = useMemo(() => {
    const filtered = rows.filter((r) => r.query.toLowerCase().includes(search.toLowerCase()));
    const sorted = [...filtered].sort((a, b) => {
      const av = a[sortKey];
      const bv = b[sortKey];
      const cmp = av < bv ? -1 : av > bv ? 1 : 0;
      return sortDir === 'asc' ? cmp : -cmp;
    });
    return sorted;
  }, [rows, search, sortKey, sortDir]);

  function setSort(k: keyof Row) {
    if (k === sortKey) setSortDir(sortDir === 'asc' ? 'desc' : 'asc');
    else {
      setSortKey(k);
      setSortDir('desc');
    }
  }

  return (
    <div className="p-3 rounded border dark:border-gray-800">
      <div className="flex items-center justify-between mb-2">
        <div className="text-sm font-medium">GSC Top Queries</div>
        <input className="px-2 py-1 border rounded text-sm" placeholder="Search queries" value={search} onChange={(e) => setSearch(e.target.value)} />
      </div>
      <div className="overflow-auto">
        <table className="min-w-full text-sm">
          <thead>
            <tr className="text-left">
              <Th onClick={() => setSort('query')}>Query</Th>
              <Th onClick={() => setSort('clicks')}>Clicks</Th>
              <Th onClick={() => setSort('impressions')}>Impressions</Th>
              <Th onClick={() => setSort('ctr')}>CTR</Th>
              <Th onClick={() => setSort('position')}>Position</Th>
            </tr>
          </thead>
          <tbody>
            {data.map((r) => (
              <tr key={r.query} className="border-t dark:border-gray-800">
                <td className="py-1 pr-3">{r.query}</td>
                <td className="py-1 pr-3">{r.clicks}</td>
                <td className="py-1 pr-3">{r.impressions}</td>
                <td className="py-1 pr-3">{(r.ctr * 100).toFixed(2)}%</td>
                <td className="py-1 pr-3">{r.position.toFixed(2)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function Th({ children, onClick }: { children: React.ReactNode; onClick?: () => void }) {
  return (
    <th className="py-1 pr-3 font-semibold cursor-pointer select-none" onClick={onClick}>
      {children}
    </th>
  );
}

