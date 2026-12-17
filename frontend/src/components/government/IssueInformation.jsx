import { FileText, Calendar, Tag, MapPin, User } from 'lucide-react'

export function IssueInformation({ issue }) {
  const loc = issue.locationDetails
  const description =
    issue.description ||
    `Civic issue reported in ${issue.ward} under ${issue.category}.`

  return (
    <section className="details-card" aria-labelledby="gov-info-heading">
      <div className="details-card-header">
        <FileText size={18} aria-hidden="true" />
        <h2 id="gov-info-heading">Issue Information</h2>
      </div>

      <p className="details-description">{description}</p>

      <dl className="gov-info-meta-grid">
        <div>
          <dt>
            <Tag size={12} aria-hidden="true" /> Category
          </dt>
          <dd>{issue.category}</dd>
        </div>
        <div>
          <dt>
            <MapPin size={12} aria-hidden="true" /> Ward
          </dt>
          <dd>{issue.ward}</dd>
        </div>
        <div>
          <dt>
            <Calendar size={12} aria-hidden="true" /> Submitted
          </dt>
          <dd>{issue.submittedAt}</dd>
        </div>
        {loc?.streetAddress && (
          <div>
            <dt>Street Address</dt>
            <dd>{loc.streetAddress}</dd>
          </div>
        )}
        {loc?.locality && (
          <div>
            <dt>Locality &amp; City</dt>
            <dd>
              {loc.locality}
              {loc.city ? `, ${loc.city}` : ''}
            </dd>
          </div>
        )}
        {loc?.pinCode && (
          <div>
            <dt>PIN Code</dt>
            <dd>{loc.pinCode}</dd>
          </div>
        )}
        {loc?.landmark && (
          <div>
            <dt>Landmark</dt>
            <dd>{loc.landmark}</dd>
          </div>
        )}
        {issue.citizenName && (
          <div>
            <dt>
              <User size={12} aria-hidden="true" /> Reported By
            </dt>
            <dd>{issue.citizenName}</dd>
          </div>
        )}
      </dl>
    </section>
  )
}
