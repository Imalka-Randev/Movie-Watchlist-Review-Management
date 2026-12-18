import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { TrendingUp } from 'lucide-react';

export const ViewingActivityChart = ({ data = [] }) => {
  const hasData = Array.isArray(data) && data.length > 0;

  return (
    <figure className="rounded-xl border border-cinema-border/70 bg-cinema-surface p-5">
      <div className="mb-4 flex items-center justify-between gap-2">
        <div>
          <h2 className="text-base font-semibold text-cinema-text">Viewing Activity</h2>
          <figcaption className="text-xs text-cinema-muted">
            Completed movies tracked by watched month
          </figcaption>
        </div>
        <TrendingUp className="h-4 w-4 text-cinema-rating" aria-hidden="true" />
      </div>

      {!hasData ? (
        <div className="flex h-64 flex-col items-center justify-center rounded-lg border border-dashed border-cinema-border/80 bg-cinema-bg/40 px-4 text-center">
          <p className="text-sm font-medium text-cinema-text">No viewing history yet</p>
          <p className="mt-1 text-xs text-cinema-muted">
            Mark movies as watched with completion dates to chart your viewing activity.
          </p>
        </div>
      ) : (
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data} margin={{ top: 8, right: 12, left: -16, bottom: 8 }}>
              <defs>
                <linearGradient id="viewingActivityFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#FACC15" stopOpacity={0.35} />
                  <stop offset="95%" stopColor="#FACC15" stopOpacity={0.02} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#334155" vertical={false} />
              <XAxis
                dataKey="label"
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
                contentStyle={{
                  backgroundColor: '#101827',
                  borderColor: '#334155',
                  borderRadius: '0.5rem',
                  color: '#F9FAFB',
                  fontSize: '0.75rem',
                }}
                formatter={(value) => [`${value} ${value === 1 ? 'movie' : 'movies'}`, 'Watched']}
              />
              <Area
                type="monotone"
                dataKey="count"
                stroke="#FACC15"
                strokeWidth={2.5}
                fill="url(#viewingActivityFill)"
                dot={{ r: 4, fill: '#FACC15', stroke: '#101827', strokeWidth: 2 }}
                activeDot={{ r: 6, fill: '#FACC15' }}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      )}
    </figure>
  );
};
