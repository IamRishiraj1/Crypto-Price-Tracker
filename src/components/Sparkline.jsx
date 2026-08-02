import { ResponsiveContainer, LineChart, Line, YAxis } from 'recharts';

/**
 * Sparkline
 * A minimal, axis-free line chart — just the shape of recent price
 * movement. Color reflects whether the window is up or down overall,
 * which is the fastest possible visual read for a trader.
 */
export default function Sparkline({ data, positive }) {
  if (!data || data.length < 2) {
    return <div className="sparkline-placeholder" />;
  }

  const stroke = positive ? 'var(--gain)' : 'var(--loss)';

  return (
    <ResponsiveContainer width="100%" height={48}>
      <LineChart data={data}>
        {/* Auto-scaled Y axis (hidden) so small moves are still visible,
            instead of flattening against a fixed 0-based scale */}
        <YAxis domain={['dataMin', 'dataMax']} hide />
        <Line
          type="monotone"
          dataKey="price"
          stroke={stroke}
          strokeWidth={1.75}
          dot={false}
          isAnimationActive={false}
        />
      </LineChart>
    </ResponsiveContainer>
  );
}
