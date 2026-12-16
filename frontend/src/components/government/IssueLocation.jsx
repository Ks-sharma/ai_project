import { ExternalLink, Map, MapPin } from 'lucide-react'

function hasValidCoordinates(coordinates) {
  return (
    coordinates &&
    typeof coordinates.lat === 'number' &&
    typeof coordinates.lng === 'number' &&
    Number.isFinite(coordinates.lat) &&
    Number.isFinite(coordinates.lng)
  )
}

function formatLandmark(landmark) {
  const trimmed = (landmark || '').trim()
  if (!trimmed) return ''
  return /^(near|opposite|beside|behind|next to)\b/i.test(trimmed)
    ? trimmed
    : `Near ${trimmed}`
}

export function IssueLocation({ issue }) {
  const loc = issue.locationDetails
  const validCoords = hasValidCoordinates(loc?.coordinates)

  const addressLine = loc
    ? [
        loc.streetAddress,
        loc.locality,
        formatLandmark(loc.landmark),
        loc.city,
        loc.pinCode,
      ]
        .filter(Boolean)
        .join(', ')
    : `${issue.ward}, ${issue.municipalityName}`

  return (
    <section className="details-card" aria-labelledby="gov-location-heading">
      <div className="details-card-header-row">
        <div className="details-card-header">
          <MapPin size={18} aria-hidden="true" />
          <h2 id="gov-location-heading">Location Information</h2>
        </div>

        {validCoords && (
          <a
            href={`https://www.google.com/maps?q=${loc.coordinates.lat},${loc.coordinates.lng}`}
            target="_blank"
            rel="noopener noreferrer"
            className="copy-id-btn maps-link-btn"
          >
            <ExternalLink size={13} aria-hidden="true" />
            <span>Open in Maps</span>
          </a>
        )}
      </div>

      <p className="details-description">{addressLine}</p>

      {validCoords ? (
        <p className="gov-coords-text">
          Coordinates: {loc.coordinates.lat.toFixed(5)},{' '}
          {loc.coordinates.lng.toFixed(5)}
        </p>
      ) : (
        <div className="details-empty-inline gov-map-unavailable">
          <Map size={18} aria-hidden="true" />
          <span>
            Map coordinates are unavailable for this report. Use the street
            address and ward details above for field dispatch.
          </span>
        </div>
      )}
    </section>
  )
}
