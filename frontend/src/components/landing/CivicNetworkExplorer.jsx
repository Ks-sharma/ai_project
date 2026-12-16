import { useState } from 'react'
import {
  Building2,
  CheckCircle2,
  ShieldCheck,
  Sparkles,
  Users,
} from 'lucide-react'
import { CIVIC_NETWORK_NODES } from '../../data/landingMockData'
import { CivicNetworkCanvas } from './CivicNetworkCanvas'

const NODE_ICONS = {
  citizens: Users,
  ai: Sparkles,
  departments: Building2,
  officials: ShieldCheck,
  resolution: CheckCircle2,
}

export function CivicNetworkExplorer() {
  const [activeNodeId, setActiveNodeId] = useState('ai')
  const activeNode =
    CIVIC_NETWORK_NODES.find((n) => n.id === activeNodeId) ||
    CIVIC_NETWORK_NODES[0]

  const connections = []
  const seen = new Set()
  for (const node of CIVIC_NETWORK_NODES) {
    for (const targetId of node.connectsTo) {
      const pairKey = [node.id, targetId].sort().join('--')
      if (seen.has(pairKey)) continue
      seen.add(pairKey)
      const target = CIVIC_NETWORK_NODES.find((n) => n.id === targetId)
      if (target) {
        const isHighlighted =
          node.id === activeNodeId || target.id === activeNodeId
        connections.push({
          key: pairKey,
          x1: node.x,
          y1: node.y,
          x2: target.x,
          y2: target.y,
          isHighlighted,
        })
      }
    }
  }

  return (
    <section
      className="landing-section landing-section-dark landing-network-section"
      aria-labelledby="civic-network-heading"
    >
      <CivicNetworkCanvas
        variant="dark"
        density="medium"
        networkStyle="relationship"
      />
      <div className="landing-container reveal-block">
        <div className="landing-section-header dark-header">
          <span className="section-eyebrow">CONNECTED CIVIC ECOSYSTEM</span>
          <h2 id="civic-network-heading">
            How every participant connects in CivicLens
          </h2>
          <p>
            Select any node in the network to explore how citizens, AI
            assistance, departments, and government officials collaborate.
          </p>
        </div>

        <div className="network-explorer-grid">
          <div className="network-canvas-wrap">
            <svg
              className="network-svg"
              viewBox="0 0 800 310"
              fill="none"
              aria-hidden="true"
            >
              {connections.map((line) => (
                <line
                  key={line.key}
                  x1={line.x1}
                  y1={line.y1}
                  x2={line.x2}
                  y2={line.y2}
                  stroke={
                    line.isHighlighted
                      ? '#40c5b8'
                      : 'rgba(131, 220, 212, 0.16)'
                  }
                  strokeWidth={line.isHighlighted ? '2.4' : '1.2'}
                  strokeDasharray={line.isHighlighted ? '6 4' : undefined}
                  className={line.isHighlighted ? 'flow-dash-line' : undefined}
                />
              ))}
            </svg>

            <div className="network-nodes-layer">
              {CIVIC_NETWORK_NODES.map((node) => {
                const Icon = NODE_ICONS[node.id] || Sparkles
                const isSelected = node.id === activeNodeId
                const isConnected = activeNode.connectsTo.includes(node.id)
                return (
                  <button
                    key={node.id}
                    type="button"
                    className={`network-node-btn depth-card ${
                      isSelected ? 'active is-selected' : ''
                    } ${isConnected ? 'is-connected' : ''}`}
                    style={{
                      left: `${(node.x / 800) * 100}%`,
                      top: `${(node.y / 310) * 100}%`,
                    }}
                    onClick={() => setActiveNodeId(node.id)}
                    aria-pressed={isSelected}
                  >
                    <span className="network-node-icon" aria-hidden="true">
                      <Icon size={16} />
                    </span>
                    <span className="network-node-label">{node.label}</span>
                  </button>
                )
              })}
            </div>
          </div>

          <div
            className="network-detail-panel depth-card is-selected"
            role="region"
            aria-live="polite"
          >
            <span className="workflow-demo-tag">{activeNode.role}</span>
            <h3>{activeNode.label}</h3>
            <p>{activeNode.description}</p>
            <div className="network-connected-list">
              <span>Connected to:</span>
              <div className="network-connected-pills">
                {activeNode.connectsTo.map((id) => {
                  const target = CIVIC_NETWORK_NODES.find((n) => n.id === id)
                  if (!target) return null
                  return (
                    <button
                      key={id}
                      type="button"
                      className="network-mini-pill"
                      onClick={() => setActiveNodeId(id)}
                    >
                      {target.label}
                    </button>
                  )
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
