import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';

type Row = { eventName: string; eventCount: number };

export default function TopEventsBar({ data }: { data: Row[] }) {
  return (
    <div className="p-3 rounded border dark:border-gray-800">
      <div className="text-sm font-medium mb-2">Top Events</div>
      <div style={{ width: '100%', height: 300 }}>
        <ResponsiveContainer>
          <BarChart data={data} margin={{ top: 10, right: 20, left: 0, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="eventName" tick={{ fontSize: 12 }} interval={0} angle={-20} textAnchor="end" height={80} />
            <YAxis tick={{ fontSize: 12 }} />
            <Tooltip />
            <Legend />
            <Bar dataKey="eventCount" name="Event Count" fill="#a855f7" />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

