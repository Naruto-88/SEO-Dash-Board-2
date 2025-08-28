import { LineChart, Line, XAxis, YAxis, Tooltip, Legend, ResponsiveContainer, CartesianGrid } from 'recharts';

type Point = { date: string; users?: number; impressions?: number };

export default function LineTimeSeries({ data, showUsers, showImpressions }: { data: Point[]; showUsers: boolean; showImpressions: boolean }) {
  return (
    <div className="p-3 rounded border dark:border-gray-800">
      <div className="text-sm font-medium mb-2">Users & Impressions Over Time</div>
      <div style={{ width: '100%', height: 300 }}>
        <ResponsiveContainer>
          <LineChart data={data} margin={{ top: 10, right: 20, left: 0, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="date" tick={{ fontSize: 12 }} />
            <YAxis tick={{ fontSize: 12 }} />
            <Tooltip />
            <Legend />
            {showUsers && <Line type="monotone" dataKey="users" name="Users" stroke="#3b82f6" dot={false} />}
            {showImpressions && <Line type="monotone" dataKey="impressions" name="Impressions" stroke="#22c55e" dot={false} />}
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

