import { useState } from 'react'
import { ChevronDown } from 'lucide-react'
import { FAQ_ITEMS } from '../../data/landingMockData'

export function FAQSection() {
  const [openIndex, setOpenIndex] = useState(0)

  return (
    <section
      id="faq"
      className="landing-section landing-section-soft"
      aria-labelledby="faq-heading"
    >
      <div className="landing-container reveal-block">
        <div className="landing-section-header">
          <span className="section-eyebrow">FREQUENTLY ASKED QUESTIONS</span>
          <h2 id="faq-heading">Common questions about CivicLens</h2>
          <p>
            Learn how citizens, municipal teams, and AI-assisted triage work
            together.
          </p>
        </div>

        <div className="faq-list">
          {FAQ_ITEMS.map((item, idx) => {
            const isOpen = openIndex === idx
            const panelId = `faq-panel-${idx}`
            const btnId = `faq-btn-${idx}`

            return (
              <div
                key={item.question}
                className={`faq-item ${isOpen ? 'open' : ''}`}
              >
                <h3>
                  <button
                    id={btnId}
                    type="button"
                    className="faq-trigger"
                    onClick={() => setOpenIndex(isOpen ? -1 : idx)}
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                  >
                    <span>{item.question}</span>
                    <ChevronDown
                      size={18}
                      className={`faq-chevron ${isOpen ? 'rotated' : ''}`}
                      aria-hidden="true"
                    />
                  </button>
                </h3>
                {isOpen && (
                  <div
                    id={panelId}
                    role="region"
                    aria-labelledby={btnId}
                    className="faq-panel"
                  >
                    <p>{item.answer}</p>
                  </div>
                )}
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
