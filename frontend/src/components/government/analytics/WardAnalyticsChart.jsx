import { MapPin } from 'lucide-react'
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts'

export function WardAnalyticsChart({
  wardData,
  selectedWard,
  onSelectWard,
}) {
  return (
    <section className="gov-panel" aria-labelledby="analytics-ward-heading">
      <div className="gov-panel-header">
        <div>
          <h2 id="analytics-ward-heading">Ward-Wise Issue Distribution</h2>
          <p>
            Sorted by total report volume. Click a ward bar or pill to filter.
          </p>
        </div>
        <span className="gov-panel-icon" aria-hidden="true">
          <MapPin size={18} />
        </span>
      </div>

      {wardData.length === 0 ? (
        <div className="analytics-chart-empty">
          No ward data matches the current filters.
        </div>
      ) : (
        <>
          <div className="analytics-chart-wrap-md">
            <ResponsiveContainer width="100%" height={260}>
              <BarChart
                data={wardData}
                layout="vertical"
                margin={{ top: 4, right: 16, left: 10, bottom: 4 }}
                onClick={(state) => {
                  const clickedWard = state?.activePayload?.[0]?.payload?.ward
                  if (clickedWard && onSelectWard) {
                    onSelectWard(
                      selectedWard === clickedWard ? 'all' : clickedWard
                    )
                  }
                }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis
                  type="number"
                  allowDecimals={false}
                  tick={{ fill: '#5d6e7f', fontSize: 12 }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  type="category"
                  dataKey="ward"
                  width={155}
                  tick={{ fill: '#172b42', fontSize: 11 }}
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
                <Legend wrapperStyle={{ fontSize: 12, paddingTop: 6 }} />
                <Bar
                  dataKey="resolved"
                  name="Resolved"
                  stackId="ward"
                  fill="#159e96"
                  barSize={18}
                  isAnimationActive={false}
                />
                <Bar
                  dataKey="pending"
                  name="Pending / Active"
                  stackId="ward"
                  fill="#122b45"
                  barSize={18}
                  isAnimationActive={false}
                />
                <Bar
                  dataKey="rejected"
                  name="Rejected"
                  stackId="ward"
                  fill="#b92b2b"
                  radius={[0, 4, 4, 0]}
                  barSize={18}
                  isAnimationActive={false}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="analytics-chip-row" aria-label="Filter by ward">
            {wardData.map((w) => {
              const isSelected = selectedWard === w.ward
              return (
                <button
                  key={w.ward}
                  type="button"
                  className={`analytics-filter-chip ${
                    isSelected ? 'active' : ''
                  }`}
                  onClick={() => onSelectWard(isSelected ? 'all' : w.ward)}
                  aria-pressed={isSelected}
                >
                  <span>{w.ward}</span>
                  <strong>{w.total}</strong>
                </button>
              )
            })}
          </div>
        </>
      )}
    </section>
  )
}
