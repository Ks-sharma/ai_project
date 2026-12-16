import { Info, TrendingUp } from 'lucide-react'
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts'

export function IssueTrendChart({ trendData }) {
  const {
    series,
    granularity,
    hasIncompleteResolutionDates,
    resolvedWithTimestamps,
    totalResolved,
  } = trendData

  const groupingLabel =
    granularity === 'daily'
      ? 'Daily grouping'
      : granularity === 'weekly'
        ? 'Weekly grouping'
        : 'Monthly grouping'

  const showResolvedSeries = resolvedWithTimestamps > 0

  return (
    <section
      className="gov-panel analytics-trend-panel"
      aria-labelledby="analytics-trend-heading"
    >
      <div className="gov-panel-header">
        <div>
          <h2 id="analytics-trend-heading">Issue Trends</h2>
          <p>
            Reported versus resolved issues over time ({groupingLabel})
          </p>
        </div>
        <span className="gov-panel-icon" aria-hidden="true">
          <TrendingUp size={18} />
        </span>
      </div>

      {!showResolvedSeries ? (
        <div className="analytics-info-banner" role="note">
          <Info size={16} aria-hidden="true" />
          <span>
            <strong>Resolution trend unavailable:</strong> Existing mock
            records do not include verified resolution timestamps, so the
            resolved series is omitted rather than displaying a misleading zero
            line. Resolving an issue in Triage records a live demo timestamp.
          </span>
        </div>
      ) : (
        hasIncompleteResolutionDates && (
          <div className="analytics-info-banner" role="note">
            <Info size={16} aria-hidden="true" />
            <span>
              Partial resolution history: {resolvedWithTimestamps} of{' '}
              {totalResolved} resolved records include a resolution timestamp.
              Submission dates are never substituted for missing resolution
              dates.
            </span>
          </div>
        )
      )}

      {series.length === 0 ? (
        <div className="analytics-chart-empty">
          No dated issue records match the current filters.
        </div>
      ) : (
        <div className="analytics-chart-wrap-lg">
          <ResponsiveContainer width="100%" height={280}>
            <LineChart
              data={series}
              margin={{ top: 10, right: 16, left: -16, bottom: 4 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis
                dataKey="label"
                tick={{ fill: '#5d6e7f', fontSize: 12 }}
                axisLine={{ stroke: '#cbd5e1' }}
                tickLine={false}
              />
              <YAxis
                allowDecimals={false}
                tick={{ fill: '#5d6e7f', fontSize: 12 }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip
                contentStyle={{
                  borderRadius: 10,
                  border: '1px solid #e2e8f0',
                  fontSize: 12,
                }}
              />
              <Legend wrapperStyle={{ fontSize: 12, paddingTop: 8 }} />
              <Line
                type="monotone"
                dataKey="reported"
                name="Issues Reported"
                stroke="#122b45"
                strokeWidth={2.5}
                dot={{ r: 4, fill: '#122b45' }}
                activeDot={{ r: 6 }}
                isAnimationActive={false}
              />
              {showResolvedSeries && (
                <Line
                  type="monotone"
                  dataKey="resolved"
                  name="Issues Resolved (Timestamped)"
                  stroke="#159e96"
                  strokeWidth={2.5}
                  dot={{ r: 4, fill: '#159e96' }}
                  activeDot={{ r: 6 }}
                  isAnimationActive={false}
                />
              )}
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}
    </section>
  )
}
