import {
  AlertOctagon,
  AlertTriangle,
  ArrowDownRight,
  Clock,
  MinusCircle,
  ShieldCheck,
} from 'lucide-react'
import { GOV_PRIORITY_META } from '../../../data/governmentDashboardMock'

const PRIORITY_ICONS = {
  critical: AlertOctagon,
  high: AlertTriangle,
  medium: MinusCircle,
  low: ArrowDownRight,
}

export function PriorityAndEfficiencySection({
  priorityData,
  totalIssues,
  selectedPriority,
  onSelectPriority,
  resolutionEfficiency,
  overdueSummary,
}) {
  return (
    <div className="analytics-bottom-grid">
      {/* Priority Overview */}
      <section
        className="gov-panel"
        aria-labelledby="analytics-priority-heading"
      >
        <div className="gov-panel-header">
          <div>
            <h2 id="analytics-priority-heading">Priority Overview</h2>
            <p>Distribution by urgency level. Click a row to filter.</p>
          </div>
          <span className="gov-panel-icon" aria-hidden="true">
            <AlertTriangle size={18} />
          </span>
        </div>

        <ul className="analytics-priority-list">
          {priorityData.map((item) => {
            const pct =
              totalIssues > 0
                ? Math.round((item.count / totalIssues) * 100)
                : 0
            const badgeMeta = GOV_PRIORITY_META[item.key] || {
              label: item.label,
              className: 'priority-low',
            }
            const isSelected = selectedPriority === item.key
            const PriorityIcon = PRIORITY_ICONS[item.key] || MinusCircle

            return (
              <li key={item.key}>
                <button
                  type="button"
                  className={`analytics-priority-btn ${
                    isSelected ? 'active' : ''
                  }`}
                  onClick={() =>
                    onSelectPriority(isSelected ? 'all' : item.key)
                  }
                  aria-pressed={isSelected}
                >
                  <div className="ward-row-top">
                    <span
                      className={`priority-badge priority-badge-icon ${badgeMeta.className}`}
                    >
                      <PriorityIcon size={12} aria-hidden="true" />
                      <span>{badgeMeta.label}</span>
                    </span>
                    <span className="ward-count">
                      {item.count} ({pct}%)
                    </span>
                  </div>
                  <div className="ward-bar-track" aria-hidden="true">
                    <div
                      className={`priority-bar-fill bar-${item.key}`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </button>
              </li>
            )
          })}
        </ul>
      </section>

      {/* Resolution Efficiency */}
      <section
        className="gov-panel"
        aria-labelledby="analytics-efficiency-heading"
      >
        <div className="gov-panel-header">
          <div>
            <h2 id="analytics-efficiency-heading">Resolution Efficiency</h2>
            <p>
              Average duration between submission and verified resolution
              timestamps
            </p>
          </div>
          <span className="gov-panel-icon" aria-hidden="true">
            <Clock size={18} />
          </span>
        </div>

        {resolutionEfficiency.avgDays === null ? (
          <div className="analytics-metric-empty" role="status">
            <strong>Average resolution time unavailable</strong>
            <p>
              {resolutionEfficiency.resolvedIssuesCount > 0
                ? `${resolutionEfficiency.resolvedIssuesCount} resolved issues in the mock dataset do not have verified resolution timestamps, so an average duration cannot be computed honestly.`
                : 'No resolved issues match the current filters.'}
            </p>
            <ul className="analytics-req-list">
              <li>Missing field: verified <code>resolved_at</code> timestamp</li>
              <li>
                Backend integration: once FastAPI provides both{' '}
                <code>submitted_at</code> and <code>resolved_at</code>, this
                metric calculates automatically
              </li>
            </ul>
          </div>
        ) : (
          <div className="analytics-efficiency-stat">
            <strong className="efficiency-big-num">
              {resolutionEfficiency.avgDays < 1
                ? `${resolutionEfficiency.avgHours} hrs`
                : `${resolutionEfficiency.avgDays} days`}
            </strong>
            <p>
              Calculated across{' '}
              <strong>{resolutionEfficiency.validCount}</strong> resolved{' '}
              {resolutionEfficiency.validCount === 1 ? 'issue' : 'issues'} with
              valid submission and resolution timestamps.
            </p>
          </div>
        )}
      </section>

      {/* Overdue & SLA Availability */}
      <section className="gov-panel" aria-labelledby="analytics-sla-heading">
        <div className="gov-panel-header">
          <div>
            <div className="sla-heading-row">
              <h2 id="analytics-sla-heading">Overdue &amp; SLA Status</h2>
              <span className="gov-demo-pill">Illustrative Demo Data</span>
            </div>
            <p>Operational tracking status</p>
          </div>
          <span className="gov-panel-icon" aria-hidden="true">
            <ShieldCheck size={18} />
          </span>
        </div>

        <div className="analytics-sla-metrics">
          <div className="sla-stat-box">
            <span>Active Issues</span>
            <strong>{overdueSummary.activeCount}</strong>
          </div>
          <div className="sla-stat-box sla-overdue">
            <span>Demo Overdue Flags</span>
            <strong>{overdueSummary.overdueCount}</strong>
          </div>
        </div>

        <div className="analytics-sla-note" role="note">
          <strong>SLA Compliance % Unavailable:</strong> Official municipal SLA
          targets (<code>sla_target_hours</code>) and issue due dates (
          <code>due_at</code>) are not yet defined by the backend. Overdue
          counts above reflect illustrative demo flags only.
        </div>
      </section>
    </div>
  )
}
