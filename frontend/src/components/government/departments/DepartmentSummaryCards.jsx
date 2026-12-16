import { Building2, FileText, Activity, CheckCircle2 } from 'lucide-react'

export function DepartmentSummaryCards({ totals }) {
  const cards = [
    {
      id: 'departments',
      label: 'Total Departments',
      value: totals.totalDepartments,
      caption: 'Active municipal service units',
      tone: 'navy',
      Icon: Building2,
    },
    {
      id: 'assigned',
      label: 'Total Assigned Issues',
      value: totals.totalAssigned,
      caption: 'Across all 5 departments',
      tone: 'teal',
      Icon: FileText,
    },
    {
      id: 'active',
      label: 'Active / Unresolved Issues',
      value: totals.totalActive,
      caption: 'Awaiting review or in progress',
      tone: 'amber',
      Icon: Activity,
    },
    {
      id: 'resolved',
      label: 'Resolved Issues',
      value: totals.totalResolved,
      caption: 'Completed municipal resolutions',
      tone: 'emerald',
      Icon: CheckCircle2,
    },
  ]

  return (
    <section
      className="stats-grid"
      aria-label="Municipal department summary statistics"
    >
      {cards.map(({ id, label, value, caption, tone, Icon }) => (
        <article key={id} className="stat-card gov-summary-card" tabIndex={0}>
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
