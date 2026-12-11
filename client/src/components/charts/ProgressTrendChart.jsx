import {
  AreaChart,
  Area,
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
          <span>{entry.name}</span>
          <span className="font-mono font-semibold text-theme-text">{entry.value}%</span>
        </div>
      ))}
    </div>
  );
}

export default function ProgressTrendChart({ data = [] }) {
  return (
    <div className="h-64 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
          <defs>
            <linearGradient id="prepScoreFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#8B72E8" stopOpacity={0.3} />
              <stop offset="95%" stopColor="#8B72E8" stopOpacity={0.02} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#EBE9F3" vertical={false} />
          <XAxis
            dataKey="label"
            tick={{ fill: '#9695AA', fontSize: 12 }}
            axisLine={{ stroke: '#EBE9F3' }}
            tickLine={false}
          />
          <YAxis
            domain={[0, 100]}
            tick={{ fill: '#9695AA', fontSize: 12 }}
            axisLine={false}
            tickLine={false}
          />
          <Tooltip content={<CustomTooltip />} />
          <Area
            type="monotone"
            dataKey="score"
            name="Prep Score"
            stroke="#6657D9"
            strokeWidth={2.5}
            fill="url(#prepScoreFill)"
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
