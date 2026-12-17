import {
  FileText,
  Clock,
  Activity,
  CheckCircle2,
  XCircle,
  AlertOctagon,
} from 'lucide-react'

export function AnalyticsKpiGrid({ kpis }) {
  const cards = [
    {
      id: 'total',
      label: 'Total Issues',
      value: kpis.total,
      caption: 'Matching current filters',
      tone: 'navy',
      Icon: FileText,
    },
    {
      id: 'awaiting',
      label: 'Awaiting Review',
      value: kpis.awaitingReview,
      caption: 'Reported & under review',
      tone: 'amber',
      Icon: Clock,
    },
    {
      id: 'in_progress',
      label: 'In Progress',
      value: kpis.inProgress,
      caption: 'Assigned & active field work',
      tone: 'teal',
      Icon: Activity,
    },
    {
      id: 'resolved',
      label: 'Resolved',
      value: kpis.resolved,
      caption: `${kpis.resolutionRate}% of filtered issues`,
      tone: 'emerald',
      Icon: CheckCircle2,
    },
    {
      id: 'rejected',
      label: 'Rejected',
      value: kpis.rejected,
      caption: 'Closed outside scope',
      tone: 'muted',
      Icon: XCircle,
    },
    {
      id: 'high_critical',
      label: 'High / Critical Priority',
      value: kpis.highCritical,
      caption: `${kpis.overdue} active overdue`,
      tone: 'danger',
      Icon: AlertOctagon,
    },
  ]

  return (
    <section
      className="analytics-kpi-grid"
      aria-label="Municipal analytics summary KPIs"
    >
      {cards.map(({ id, label, value, caption, tone, Icon }) => (
        <article
          key={id}
          className="stat-card gov-summary-card"
          tabIndex={0}
        >
          <div className="stat-card-header">
            <span className="stat-label">{label}</span>
            <span
              className={`stat-icon-badge tone-${tone}`}
              aria-hidden="true"
            >
              <Icon size={19} />
            </span>
          </div>
          <strong className="stat-value">{value}</strong>
          <span className="stat-caption">{caption}</span>
        </article>
      ))}
    </section>
  )
}
