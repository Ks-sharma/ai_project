import { PieChart as PieIcon } from 'lucide-react'
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
} from 'recharts'

const CATEGORY_COLORS = [
  '#122b45',
  '#159e96',
  '#2c5282',
  '#38b2ac',
  '#4a5568',
  '#0d9488',
  '#64748b',
]

export function CategoryDistributionChart({
  categoryData,
  selectedCategory,
  onSelectCategory,
}) {
  const totalCount = categoryData.reduce((sum, item) => sum + item.value, 0)

  return (
    <section
      className="gov-panel"
      aria-labelledby="analytics-category-heading"
    >
      <div className="gov-panel-header">
        <div>
          <h2 id="analytics-category-heading">Issues by Category</h2>
          <p>Share of filtered reports across civic categories</p>
        </div>
        <span className="gov-panel-icon" aria-hidden="true">
          <PieIcon size={18} />
        </span>
      </div>

      {categoryData.length === 0 ? (
        <div className="analytics-chart-empty">
          No category data matches the current filters.
        </div>
      ) : (
        <div className="analytics-donut-layout">
          <div className="analytics-donut-wrap">
            <div className="analytics-donut-center" aria-hidden="true">
              <strong>{totalCount}</strong>
              <span>Issues</span>
            </div>
            <ResponsiveContainer width="100%" height={230}>
              <PieChart>
                <Pie
                  data={categoryData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={56}
                  outerRadius={88}
                  paddingAngle={2}
                  isAnimationActive={false}
                  onClick={(entry) => {
                    if (entry?.name && onSelectCategory) {
                      onSelectCategory(
                        selectedCategory === entry.name ? 'all' : entry.name
                      )
                    }
                  }}
                >
                  {categoryData.map((entry, idx) => (
                    <Cell
                      key={entry.name}
                      fill={CATEGORY_COLORS[idx % CATEGORY_COLORS.length]}
                      stroke={
                        selectedCategory === entry.name ? '#122b45' : '#ffffff'
                      }
                      strokeWidth={selectedCategory === entry.name ? 3 : 1.5}
                      style={{ cursor: 'pointer' }}
                    />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(value, name) => [`${value} issues`, name]}
                  contentStyle={{
                    borderRadius: 10,
                    border: '1px solid #e2e8f0',
                    fontSize: 12,
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <ul className="analytics-legend-list" aria-label="Category breakdown">
            {categoryData.map((entry, idx) => {
              const color = CATEGORY_COLORS[idx % CATEGORY_COLORS.length]
              const isSelected = selectedCategory === entry.name
              return (
                <li key={entry.name}>
                  <button
                    type="button"
                    className={`analytics-legend-btn ${
                      isSelected ? 'active' : ''
                    }`}
                    onClick={() =>
                      onSelectCategory(isSelected ? 'all' : entry.name)
                    }
                    aria-pressed={isSelected}
                  >
                    <span className="analytics-legend-left">
                      <span
                        className="analytics-legend-dot"
                        style={{ backgroundColor: color }}
                        aria-hidden="true"
                      />
                      <span className="analytics-legend-name">
                        {entry.name}
                      </span>
                    </span>
                    <span className="analytics-legend-val">
                      {entry.value} ({entry.percentage}%)
                    </span>
                  </button>
                </li>
              )
            })}
          </ul>
        </div>
      )}
    </section>
  )
}
