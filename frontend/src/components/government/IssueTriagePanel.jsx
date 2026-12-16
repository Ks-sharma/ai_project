import { useState } from 'react'
import {
  AlertCircle,
  CheckCircle2,
  ClipboardCheck,
  Loader2,
  Save,
  ShieldAlert,
} from 'lucide-react'
import {
  GOVERNMENT_DEPARTMENTS,
  GOV_PRIORITY_META,
  GOV_STATUS_META,
  MOCK_OFFICIAL_ASSIGNEES,
} from '../../data/governmentDashboardMock'
import {
  getAllowedStatusChoices,
  TERMINAL_STATUSES,
  validateTriageForm,
} from '../../utils/governmentIssueWorkflow'
import { saveGovernmentIssueTriage } from '../../services/governmentIssueService'

export function IssueTriagePanel({ issue, onIssueUpdated }) {
  const [status, setStatus] = useState(issue.status)
  const [priority, setPriority] = useState(issue.priority)
  const [department, setDepartment] = useState(issue.department)
  const [assignedOfficial, setAssignedOfficial] = useState(
    issue.assignedOfficial || ''
  )
  const [remarks, setRemarks] = useState('')
  const [markReviewed, setMarkReviewed] = useState(Boolean(issue.reviewed))
  const [fieldErrors, setFieldErrors] = useState({
    status: '',
    priority: '',
    department: '',
    remarks: '',
  })
  const [saveError, setSaveError] = useState('')
  const [saveSuccess, setSaveSuccess] = useState('')
  const [isSaving, setIsSaving] = useState(false)

  const allowedStatuses = getAllowedStatusChoices(issue.status)
  const isTerminal = TERMINAL_STATUSES.has(issue.status)

  const hasChanges =
    status !== issue.status ||
    priority !== issue.priority ||
    department !== issue.department ||
    assignedOfficial !== (issue.assignedOfficial || '') ||
    remarks.trim() !== '' ||
    markReviewed !== Boolean(issue.reviewed)

  function handleQuickMarkReviewed() {
    setSaveError('')
    setSaveSuccess('')
    setMarkReviewed(true)
    if (
      issue.status === 'awaiting_review' ||
      issue.status === 'reported'
    ) {
      setStatus('under_review')
    }
  }

  async function handleSave(event) {
    event.preventDefault()
    if (isSaving || !hasChanges) return

    setSaveError('')
    setSaveSuccess('')

    const validation = validateTriageForm({
      currentStatus: issue.status,
      nextStatus: status,
      priority,
      department,
      remarks,
    })

    if (!validation.isValid) {
      setFieldErrors(validation.errors)
      return
    }

    setFieldErrors({ status: '', priority: '', department: '', remarks: '' })
    setIsSaving(true)

    try {
      const result = await saveGovernmentIssueTriage(issue.id, {
        status,
        priority,
        department,
        assignedOfficial,
        remarks,
        markReviewed,
      })

      setRemarks('')
      setSaveSuccess(
        result.isDemo
          ? 'Demo changes saved locally in this session (backend integration pending).'
          : 'Triage changes saved.'
      )
      onIssueUpdated(result.issue)
    } catch (err) {
      setSaveError(
        err instanceof Error ? err.message : 'Failed to save triage changes.'
      )
    } finally {
      setIsSaving(false)
    }
  }

  const remarksLabel =
    status === 'rejected'
      ? 'Rejection Reason (Required)'
      : status === 'resolved'
        ? 'Resolution Notes (Required)'
        : 'Official Remarks'

  return (
    <section
      className="details-card gov-triage-panel"
      aria-labelledby="triage-panel-heading"
    >
      <div className="gov-triage-header">
        <div>
          <span className="welcome-eyebrow">OFFICIAL TRIAGE</span>
          <h2 id="triage-panel-heading">Manage &amp; Assign</h2>
        </div>
        {hasChanges && (
          <span className="unsaved-pill" role="status">
            Unsaved changes
          </span>
        )}
      </div>

      {/* Quick Review Action */}
      {!issue.reviewed && !isTerminal && (
        <div className="triage-review-banner">
          <div>
            <strong>Pending Initial Review</strong>
            <p>Mark this report as reviewed to begin department triage.</p>
          </div>
          <button
            type="button"
            className="triage-review-btn"
            onClick={handleQuickMarkReviewed}
            disabled={isSaving || markReviewed}
          >
            <ClipboardCheck size={15} aria-hidden="true" />
            <span>{markReviewed ? 'Reviewed (Draft)' : 'Mark Reviewed'}</span>
          </button>
        </div>
      )}

      <form className="triage-form" onSubmit={handleSave} noValidate>
        {/* Status */}
        <div className="triage-field">
          <label htmlFor="triage-status" className="field-label">
            Workflow Status
          </label>
          <select
            id="triage-status"
            value={status}
            onChange={(e) => {
              setStatus(e.target.value)
              setSaveError('')
              setSaveSuccess('')
              if (fieldErrors.status || fieldErrors.remarks) {
                setFieldErrors((prev) => ({
                  ...prev,
                  status: '',
                  remarks: '',
                }))
              }
            }}
            disabled={isSaving || isTerminal}
            aria-invalid={Boolean(fieldErrors.status)}
            aria-describedby={
              fieldErrors.status ? 'triage-status-error' : undefined
            }
            className={fieldErrors.status ? 'input-error' : ''}
          >
            {allowedStatuses.map((st) => (
              <option key={st} value={st}>
                {GOV_STATUS_META[st]?.label || st}
              </option>
            ))}
          </select>
          {isTerminal && (
            <span className="triage-hint">
              This issue is in a terminal state ({GOV_STATUS_META[issue.status]?.label}).
            </span>
          )}
          {fieldErrors.status && (
            <p id="triage-status-error" className="field-error" role="alert">
              <AlertCircle size={14} aria-hidden="true" />
              <span>{fieldErrors.status}</span>
            </p>
          )}
        </div>

        {/* Priority */}
        <div className="triage-field">
          <div className="triage-label-row">
            <label htmlFor="triage-priority" className="field-label">
              Priority
            </label>
            <span
              className={`priority-badge ${
                GOV_PRIORITY_META[priority]?.className || ''
              }`}
            >
              {GOV_PRIORITY_META[priority]?.label || priority}
            </span>
          </div>
          <select
            id="triage-priority"
            value={priority}
            onChange={(e) => {
              setPriority(e.target.value)
              setSaveError('')
              setSaveSuccess('')
            }}
            disabled={isSaving}
          >
            {Object.entries(GOV_PRIORITY_META).map(([key, meta]) => (
              <option key={key} value={key}>
                {meta.label}
              </option>
            ))}
          </select>
        </div>

        {/* Department Assignment */}
        <div className="triage-field">
          <label htmlFor="triage-department" className="field-label">
            Assigned Department
          </label>
          <select
            id="triage-department"
            value={department}
            onChange={(e) => {
              setDepartment(e.target.value)
              setSaveError('')
              setSaveSuccess('')
            }}
            disabled={isSaving}
          >
            {GOVERNMENT_DEPARTMENTS.map((dept) => (
              <option key={dept} value={dept}>
                {dept}
              </option>
            ))}
          </select>
        </div>

        {/* Official Assignee */}
        <div className="triage-field">
          <label htmlFor="triage-official" className="field-label">
            Assigned Official{' '}
            <span className="optional-label">(Illustrative)</span>
          </label>
          <select
            id="triage-official"
            value={assignedOfficial}
            onChange={(e) => {
              setAssignedOfficial(e.target.value)
              setSaveError('')
              setSaveSuccess('')
            }}
            disabled={isSaving}
          >
            <option value="">Unassigned</option>
            {(() => {
              const deptOfficials = MOCK_OFFICIAL_ASSIGNEES.filter(
                (off) => off.department === department
              )
              const otherOfficials = MOCK_OFFICIAL_ASSIGNEES.filter(
                (off) => off.department !== department
              )
              return (
                <>
                  {deptOfficials.length > 0 && (
                    <optgroup label={`${department} Roster`}>
                      {deptOfficials.map((off) => (
                        <option key={off.id} value={off.name}>
                          {off.name} — {off.title}
                        </option>
                      ))}
                    </optgroup>
                  )}
                  {otherOfficials.length > 0 && (
                    <optgroup label="Other Municipal Officials">
                      {otherOfficials.map((off) => (
                        <option key={off.id} value={off.name}>
                          {off.name} ({off.department})
                        </option>
                      ))}
                    </optgroup>
                  )}
                </>
              )
            })()}
          </select>
        </div>

        {/* Remarks / Resolution Notes / Rejection Reason */}
        <div className="triage-field">
          <label htmlFor="triage-remarks" className="field-label">
            {remarksLabel}
          </label>
          <textarea
            id="triage-remarks"
            rows={3}
            placeholder={
              status === 'rejected'
                ? 'Explain why this report is being rejected...'
                : status === 'resolved'
                  ? 'Summarize the work completed to resolve this issue...'
                  : 'Add internal review or dispatch remarks...'
            }
            value={remarks}
            onChange={(e) => {
              setRemarks(e.target.value)
              setSaveError('')
              setSaveSuccess('')
              if (fieldErrors.remarks) {
                setFieldErrors((prev) => ({ ...prev, remarks: '' }))
              }
            }}
            disabled={isSaving}
            aria-required={status === 'rejected' || status === 'resolved'}
            aria-invalid={Boolean(fieldErrors.remarks)}
            aria-describedby={
              fieldErrors.remarks ? 'triage-remarks-error' : undefined
            }
            className={fieldErrors.remarks ? 'input-error' : ''}
          />
          {fieldErrors.remarks && (
            <p id="triage-remarks-error" className="field-error" role="alert">
              <AlertCircle size={14} aria-hidden="true" />
              <span>{fieldErrors.remarks}</span>
            </p>
          )}
        </div>

        {saveError && (
          <div className="form-error-banner" role="alert">
            <AlertCircle size={16} aria-hidden="true" />
            <span>{saveError}</span>
          </div>
        )}

        {saveSuccess && (
          <div className="triage-success-banner" role="status">
            <CheckCircle2 size={16} aria-hidden="true" />
            <span>{saveSuccess}</span>
          </div>
        )}

        <button
          type="submit"
          className="quick-action-btn triage-save-btn"
          disabled={isSaving || !hasChanges}
          aria-busy={isSaving}
        >
          {isSaving ? (
            <>
              <Loader2 size={17} className="spin-icon" aria-hidden="true" />
              <span>Saving Changes...</span>
            </>
          ) : (
            <>
              <Save size={17} aria-hidden="true" />
              <span>Save Triage Changes</span>
            </>
          )}
        </button>

        <div className="triage-auth-note">
          <ShieldAlert size={14} aria-hidden="true" />
          <span>
            Backend must enforce municipality scope, role permissions, and
            allowed workflow transitions.
          </span>
        </div>
      </form>
    </section>
  )
}
