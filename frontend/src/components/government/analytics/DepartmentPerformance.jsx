import { Building2 } from 'lucide-react'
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

export function DepartmentPerformance({
  departmentData,
  selectedDepartment,
  onSelectDepartment,
}) {
  const { departments, unassignedCount } = departmentData

  return (
    <section
      className="gov-panel"
      aria-labelledby="analytics-dept-heading"
    >
      <div className="gov-panel-header">
        <div>
          <h2 id="analytics-dept-heading">Department Performance</h2>
          <p>
            Workload comparison across assigned municipal departments. Click a
            bar or row to filter.
            {unassignedCount > 0
              ? ` (${unassignedCount} unassigned excluded)`
              : ''}
          </p>
        </div>
        <span className="gov-panel-icon" aria-hidden="true">
          <Building2 size={18} />
        </span>
      </div>

      {departments.length === 0 ? (
        <div className="analytics-chart-empty">
          No department-assigned issues match the current filters.
        </div>
      ) : (
        <div className="analytics-dept-layout">
          <div className="analytics-chart-wrap-md">
            <ResponsiveContainer width="100%" height={260}>
              <BarChart
                data={departments}
                layout="vertical"
                margin={{ top: 6, right: 16, left: 10, bottom: 4 }}
                onClick={(state) => {
                  const clickedDept =
                    state?.activePayload?.[0]?.payload?.department
                  if (clickedDept && onSelectDepartment) {
                    onSelectDepartment(
                      selectedDepartment === clickedDept ? 'all' : clickedDept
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
                  dataKey="department"
                  width={165}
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
                  stackId="dept"
                  fill="#159e96"
                  barSize={18}
                  isAnimationActive={false}
                />
                <Bar
                  dataKey="unresolved"
                  name="Unresolved / Active"
                  stackId="dept"
                  fill="#122b45"
                  barSize={18}
                  isAnimationActive={false}
                />
                <Bar
                  dataKey="rejected"
                  name="Rejected"
                  stackId="dept"
                  fill="#b92b2b"
                  radius={[0, 4, 4, 0]}
                  barSize={18}
                  isAnimationActive={false}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="issues-table-wrap">
            <table className="issues-table analytics-dept-table">
              <thead>
                <tr>
                  <th scope="col">Department</th>
                  <th scope="col">Total Issues</th>
                  <th scope="col">Resolved</th>
                  <th scope="col">Unresolved / Active</th>
                  <th scope="col">Rejected</th>
                </tr>
              </thead>
              <tbody>
                {departments.map((dept) => {
                  const isSelected = selectedDepartment === dept.department
                  return (
                    <tr
                      key={dept.department}
                      className={`issue-row-interactive ${
                        isSelected ? 'analytics-row-selected' : ''
                      }`}
                      tabIndex={0}
                      role="button"
                      aria-pressed={isSelected}
                      onClick={() =>
                        onSelectDepartment(
                          isSelected ? 'all' : dept.department
                        )
                      }
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault()
                          onSelectDepartment(
                            isSelected ? 'all' : dept.department
                          )
                        }
                      }}
                    >
                      <td>
                        <strong className="analytics-dept-name">
                          {dept.department}
                        </strong>
                      </td>
                      <td className="analytics-num-cell">{dept.total}</td>
                      <td>
                        <span className="status-badge status-resolved">
                          {dept.resolved}
                        </span>
                      </td>
                      <td>
                        <span className="status-badge status-in-progress">
                          {dept.unresolved}
                        </span>
                      </td>
                      <td>
                        <span className="status-badge status-rejected">
                          {dept.rejected}
                        </span>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </section>
  )
}
