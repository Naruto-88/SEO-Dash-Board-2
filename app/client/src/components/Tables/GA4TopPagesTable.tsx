type Row = { path: string; title: string; views: number; sessions: number; conversions: number };

export default function GA4TopPagesTable({ rows }: { rows: Row[] }) {
  return (
    <div className="p-3 rounded border dark:border-gray-800">
      <div className="text-sm font-medium mb-2">GA4 Top Pages</div>
      <div className="overflow-auto">
        <table className="min-w-full text-sm">
          <thead>
            <tr className="text-left">
              <th className="py-1 pr-3 font-semibold">Path</th>
              <th className="py-1 pr-3 font-semibold">Title</th>
              <th className="py-1 pr-3 font-semibold">Views</th>
              <th className="py-1 pr-3 font-semibold">Sessions</th>
              <th className="py-1 pr-3 font-semibold">Conversions</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.path} className="border-t dark:border-gray-800">
                <td className="py-1 pr-3 whitespace-nowrap">{r.path}</td>
                <td className="py-1 pr-3">{r.title}</td>
                <td className="py-1 pr-3">{r.views}</td>
                <td className="py-1 pr-3">{r.sessions}</td>
                <td className="py-1 pr-3">{r.conversions}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

