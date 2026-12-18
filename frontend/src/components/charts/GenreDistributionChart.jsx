import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { BarChart3 } from 'lucide-react';

export const GenreDistributionChart = ({ data = [] }) => {
  const hasData = Array.isArray(data) && data.length > 0;

  return (
    <figure className="rounded-xl border border-cinema-border/70 bg-cinema-surface p-5">
      <div className="mb-4 flex items-center justify-between gap-2">
        <div>
          <h2 className="text-base font-semibold text-cinema-text">Genre Distribution</h2>
          <figcaption className="text-xs text-cinema-muted">
            Number of movies stored per genre across your collection
          </figcaption>
        </div>
        <BarChart3 className="h-4 w-4 text-cinema-muted" aria-hidden="true" />
      </div>

      {!hasData ? (
        <div className="flex h-64 flex-col items-center justify-center rounded-lg border border-dashed border-cinema-border/80 bg-cinema-bg/40 px-4 text-center">
          <p className="text-sm font-medium text-cinema-text">No genre data yet</p>
          <p className="mt-1 text-xs text-cinema-muted">
            Add movies with genres to see your collection breakdown.
          </p>
        </div>
      ) : (
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data} margin={{ top: 8, right: 12, left: -16, bottom: 8 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#334155" vertical={false} />
              <XAxis
                dataKey="genre"
                stroke="#94A3B8"
                tick={{ fill: '#94A3B8', fontSize: 12 }}
                tickLine={false}
                axisLine={{ stroke: '#334155' }}
              />
              <YAxis
                allowDecimals={false}
                stroke="#94A3B8"
                tick={{ fill: '#94A3B8', fontSize: 12 }}
                tickLine={false}
                axisLine={{ stroke: '#334155' }}
              />
              <Tooltip
                cursor={{ fill: 'rgba(249, 250, 251, 0.06)' }}
                contentStyle={{
                  backgroundColor: '#101827',
                  borderColor: '#334155',
                  borderRadius: '0.5rem',
                  color: '#F9FAFB',
                  fontSize: '0.75rem',
                }}
                formatter={(value) => [`${value} ${value === 1 ? 'movie' : 'movies'}`, 'Count']}
              />
              <Bar dataKey="count" fill="#E50914" radius={[6, 6, 0, 0]} maxBarSize={44} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </figure>
  );
};
