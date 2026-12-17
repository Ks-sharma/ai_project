import { ArrowRight, Clock } from 'lucide-react'
import { GOV_STATUS_META } from '../../data/governmentDashboardMock'

export function IssueActivityTimeline({ activities = [] }) {
  return (
    <section
      className="details-card"
      aria-labelledby="gov-activity-timeline-heading"
    >
      <div className="details-card-header">
        <Clock size={18} aria-hidden="true" />
        <h2 id="gov-activity-timeline-heading">Official Activity Timeline</h2>
      </div>

      {activities.length === 0 ? (
        <div className="details-empty-inline">
          <Clock size={18} aria-hidden="true" />
          <span>No activity events recorded yet for this issue.</span>
        </div>
      ) : (
        <ol className="gov-timeline-list">
          {activities.map((item) => {
            const prevMeta = item.previousStatus
              ? GOV_STATUS_META[item.previousStatus]
              : null
            const nextMeta = item.newStatus
              ? GOV_STATUS_META[item.newStatus]
              : null

            return (
              <li key={item.id} className="gov-timeline-item">
                <span className="gov-timeline-dot" aria-hidden="true" />
                <div className="gov-timeline-body">
                  <div className="gov-timeline-top">
                    <strong>{item.eventType}</strong>
                    <span className="gov-timeline-time">{item.timestamp}</span>
                  </div>

                  {(prevMeta || nextMeta) && (
                    <div className="gov-timeline-transition">
                      {prevMeta && (
                        <span className={`status-badge ${prevMeta.className}`}>
                          {prevMeta.label}
                        </span>
                      )}
                      {prevMeta && nextMeta && (
                        <ArrowRight size={13} aria-hidden="true" />
                      )}
                      {nextMeta && (
                        <span className={`status-badge ${nextMeta.className}`}>
                          {nextMeta.label}
                        </span>
                      )}
                    </div>
                  )}

                  {(item.official || item.department) && (
                    <span className="gov-timeline-actor">
                      {[item.official, item.department]
                        .filter(Boolean)
                        .join(' · ')}
                    </span>
                  )}

                  {item.remarks && (
                    <p className="gov-timeline-remarks">{item.remarks}</p>
                  )}
                </div>
              </li>
            )
          })}
        </ol>
      )}
    </section>
  )
}
