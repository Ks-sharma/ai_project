/**
 * Subtle architectural line-art and civic grid illustration for the branding panel.
 * Purely decorative (aria-hidden) and designed to preserve text contrast.
 */
export function CivicSkylineIllustration() {
  return (
    <svg
      className="civic-illustration"
      viewBox="0 0 640 360"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      {/* Subtle perspective civic street grid */}
      <g stroke="rgba(131, 220, 212, 0.08)" strokeWidth="1">
        <line x1="0" y1="305" x2="640" y2="305" />
        <line x1="0" y1="330" x2="640" y2="330" />
        <line x1="120" y1="305" x2="60" y2="360" />
        <line x1="250" y1="305" x2="215" y2="360" />
        <line x1="390" y1="305" x2="425" y2="360" />
        <line x1="520" y1="305" x2="580" y2="360" />
      </g>

      {/* City skyline line-art */}
      <g stroke="rgba(227, 237, 243, 0.12)" strokeWidth="1.25" strokeLinejoin="round">
        {/* Left residential/commercial block */}
        <path d="M24 305V225H78V305" />
        <line x1="38" y1="245" x2="64" y2="245" />
        <line x1="38" y1="263" x2="64" y2="263" />
        <line x1="38" y1="281" x2="64" y2="281" />

        {/* Mid-left tower */}
        <path d="M92 305V168H154V305" />
        <path d="M108 168V152H138V168" />
        <line x1="108" y1="190" x2="138" y2="190" />
        <line x1="108" y1="210" x2="138" y2="210" />
        <line x1="108" y1="230" x2="138" y2="230" />
        <line x1="108" y1="250" x2="138" y2="250" />

        {/* Civic Hall with dome */}
        <path d="M180 305V218H310V305" />
        <path d="M196 218V198H294V218" />
        <path d="M215 198C215 174 275 174 275 198" />
        <line x1="245" y1="164" x2="245" y2="180" />
        {/* Civic pillars */}
        <line x1="205" y1="235" x2="205" y2="292" />
        <line x1="225" y1="235" x2="225" y2="292" />
        <line x1="245" y1="235" x2="245" y2="292" />
        <line x1="265" y1="235" x2="265" y2="292" />
        <line x1="285" y1="235" x2="285" y2="292" />

        {/* Modern mid-right high-rise */}
        <path d="M332 305V136H408V305" />
        <line x1="370" y1="136" x2="370" y2="112" />
        <line x1="348" y1="160" x2="392" y2="160" />
        <line x1="348" y1="182" x2="392" y2="182" />
        <line x1="348" y1="204" x2="392" y2="204" />
        <line x1="348" y1="226" x2="392" y2="226" />
        <line x1="348" y1="248" x2="392" y2="248" />

        {/* Right block & stepped tower */}
        <path d="M424 305V196H494V305" />
        <path d="M510 305V152H572V305" />
        <path d="M524 152V132H558V152" />
        <path d="M584 305V232H628V305" />
      </g>

      {/* Sparing teal civic connection nodes & arcs */}
      <g stroke="rgba(64, 197, 184, 0.28)" strokeWidth="1.25">
        <path
          d="M123 142C168 106 206 112 245 152"
          strokeDasharray="4 4"
        />
        <path
          d="M245 152C290 116 330 98 370 106"
          strokeDasharray="4 4"
        />
        <path
          d="M370 106C435 110 492 120 541 126"
          strokeDasharray="4 4"
        />
      </g>

      <g fill="#40c5b8">
        <circle cx="123" cy="142" r="3" fillOpacity="0.65" />
        <circle cx="123" cy="142" r="7" fillOpacity="0.14" />

        <circle cx="245" cy="152" r="3.5" fillOpacity="0.8" />
        <circle cx="245" cy="152" r="8" fillOpacity="0.16" />

        <circle cx="370" cy="106" r="3" fillOpacity="0.65" />
        <circle cx="370" cy="106" r="7" fillOpacity="0.14" />

        <circle cx="541" cy="126" r="2.5" fillOpacity="0.55" />
      </g>
    </svg>
  )
}
