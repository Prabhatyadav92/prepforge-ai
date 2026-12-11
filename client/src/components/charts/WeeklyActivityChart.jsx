import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';

function CustomTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-lg border border-theme-border bg-white px-3 py-2 text-xs shadow-soft">
      <p className="mb-1 font-semibold text-theme-text">{label}</p>
      {payload.map((entry) => (
        <div key={entry.dataKey} className="flex items-center justify-between gap-4 text-theme-muted">
          <span className="flex items-center gap-1.5">
            <span
              className="h-2 w-2 rounded-full"
              style={{ backgroundColor: entry.color }}
            />
            {entry.name}
          </span>
          <span className="font-mono font-semibold text-theme-text">{entry.value}</span>
        </div>
      ))}
    </div>
  );
}

export default function WeeklyActivityChart({ data = [] }) {
  return (
    <div className="h-64 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#EBE9F3" vertical={false} />
          <XAxis
            dataKey="day"
            tick={{ fill: '#9695AA', fontSize: 12 }}
            axisLine={{ stroke: '#EBE9F3' }}
            tickLine={false}
          />
          <YAxis
            tick={{ fill: '#9695AA', fontSize: 12 }}
            axisLine={false}
            tickLine={false}
            allowDecimals={false}
          />
          <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(139, 114, 232, 0.08)' }} />
          <Bar dataKey="questions" name="MCQs" fill="#6657D9" radius={[4, 4, 0, 0]} maxBarSize={24} />
          <Bar dataKey="coding" name="Coding" fill="#8B72E8" radius={[4, 4, 0, 0]} maxBarSize={24} />
          <Bar dataKey="topics" name="Topics" fill="#56B99A" radius={[4, 4, 0, 0]} maxBarSize={24} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
