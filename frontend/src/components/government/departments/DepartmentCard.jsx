import { Link } from 'react-router-dom'
import {
  ArrowRight,
  Construction,
  Droplets,
  Lightbulb,
  Trash2,
  Trees,
  Building2,
  UserCheck,
} from 'lucide-react'

const DEPT_ICONS = {
  roads: Construction,
  parks: Trees,
  water: Droplets,
  lighting: Lightbulb,
  sanitation: Trash2,
}

export function DepartmentCard({ department }) {
  const Icon = DEPT_ICONS[department.iconKey] || Building2
  const workloadPct =
    department.total > 0
      ? Math.round((department.active / department.total) * 100)
      : 0

  return (
    <article className="dept-dir-card">
      <div className="dept-dir-top">
        <span className="dept-dir-icon" aria-hidden="true">
          <Icon size={20} />
        </span>
        <div className="dept-dir-title-wrap">
          <h2>{department.name}</h2>
          <p>{department.description}</p>
        </div>
      </div>

      <div className="dept-dir-stats-row">
        <div className="dept-dir-stat">
          <span>Assigned</span>
          <strong>{department.total}</strong>
        </div>
        <div className="dept-dir-stat">
          <span>Active</span>
          <strong>{department.active}</strong>
        </div>
        <div className="dept-dir-stat">
          <span>Resolved</span>
          <strong>{department.resolved}</strong>
        </div>
        {department.rejected > 0 && (
          <div className="dept-dir-stat">
            <span>Rejected</span>
            <strong>{department.rejected}</strong>
          </div>
        )}
      </div>

      <div className="dept-dir-progress-block">
        <div className="dept-dir-progress-labels">
          <span>
            Active workload: <strong>{workloadPct}%</strong>
          </span>
          <span>
            {department.resolutionRate !== null
              ? `${department.resolutionRate}% resolved`
              : 'No assigned issues'}
          </span>
        </div>
        <div className="dept-bar-track" aria-hidden="true">
          <div
            className="dept-bar-fill"
            style={{
              width: `${
                department.resolutionRate !== null
                  ? department.resolutionRate
                  : 0
              }%`,
            }}
          />
        </div>
      </div>

      <div className="dept-dir-roster-line">
        <UserCheck size={14} aria-hidden="true" />
        <span>
          {Array.isArray(department.officers) && department.officers.length > 0
            ? `${department.officers.length} Roster ${
                department.officers.length === 1 ? 'Officer' : 'Officers'
              }: ${department.officers.map((off) => off.name).join(', ')}`
            : 'No department-assigned officer in demo roster'}
        </span>
      </div>

      <Link
        to={`/government/departments/${department.id}`}
        className="view-details-btn dept-dir-cta"
      >
        <span>View Details</span>
        <ArrowRight size={15} aria-hidden="true" />
      </Link>
    </article>
  )
}
