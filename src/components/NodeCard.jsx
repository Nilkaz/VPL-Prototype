import React, { useState } from 'react'
import Port from './Port.jsx'
import StateIndicator from './StateIndicator.jsx'

// Message shown on hover per state
const STATE_HOVER_MESSAGE = {
  active:   'Executes normally',
  inactive: 'Skipped in execution',
  selected: 'Executes normally',
  frozen:   'Output cached, not re-run',
  warning:  'Executes, may fail downstream',
  error:    'Blocked, propagates error upstream',
}

// Box accent colours — border + text tinted to match the state
const MESSAGE_BOX_STYLE = {
  active:   { borderColor: '#999999', color: '#444444', background: '#FFFFFF' },
  inactive: { borderColor: '#CCCCCC', color: '#888888', background: '#FFFFFF' },
  selected: { borderColor: '#4A90E2', color: '#2266BB', background: '#F0F6FF' },
  frozen:   { borderColor: '#999999', color: '#555555', background: '#FFFFFF' },
  warning:  { borderColor: '#FFB81C', color: '#7A5800', background: '#FFFBE6' },
  error:    { borderColor: '#D0021B', color: '#A00014', background: '#FFF0F0' },
}

const STATE_BG = {
  active:   'var(--color-node-active)',
  inactive: 'var(--color-node-inactive)',
  selected: 'var(--color-node-selected)',
  frozen:   'var(--color-node-frozen)',
  warning:  'var(--color-node-warning)',
  error:    'var(--color-node-error)',
}

const STATE_BORDER = {
  active:   '1px solid var(--color-border-active)',
  inactive: '1px solid var(--color-border-inactive)',
  selected: '2px solid var(--color-border-selected)',
  frozen:   '1px dashed var(--color-border-frozen)',
  warning:  '1px solid var(--color-border-warning)',
  error:    '1px solid var(--color-border-error)',
}

const TITLE_BG = {
  active:   'rgba(0,0,0,0.08)',
  inactive: 'rgba(0,0,0,0.04)',
  selected: 'rgba(74,144,226,0.18)',
  frozen:   'rgba(0,0,0,0.06)',
  warning:  'rgba(0,0,0,0.07)',
  error:    'rgba(208,2,27,0.10)',
}

export default function NodeCard({
  node,
  isSelected,
  connectedPorts = new Set(),
  onMouseDown,
  onPortMouseDown,
  onPortMouseUp,
  onValueChange,
}) {
  const { id, title, state = 'active', ports = [], position } = node
  const effectiveState = isSelected ? 'selected' : state

  const inputPorts  = ports.filter(p => p.direction === 'input')
  const outputPorts = ports.filter(p => p.direction === 'output')

  const titleBg  = TITLE_BG[effectiveState] || TITLE_BG.active
  const msgText  = STATE_HOVER_MESSAGE[effectiveState]
  const msgStyle = MESSAGE_BOX_STYLE[effectiveState]

  const [hovered, setHovered] = useState(false)

  return (
    <div
      className={`node-card node-card--${effectiveState}`}
      style={{
        position: 'absolute',
        left: position.x,
        top:  position.y,
        width: 'var(--node-width)',
        minHeight: 'var(--node-min-height)',
        background: STATE_BG[effectiveState],
        border: STATE_BORDER[effectiveState],
        borderRadius: 'var(--border-radius-md)',
        boxShadow: isSelected
          ? 'var(--shadow-focus), var(--shadow-medium)'
          : 'var(--shadow-light)',
        cursor: 'grab',
        userSelect: 'none',
        transition: `box-shadow var(--transition-fast) var(--easing),
                     background var(--transition-fast) var(--easing)`,
        zIndex: isSelected ? 10 : 1,
        // overflow visible so the message box can escape the node boundary
        overflow: 'visible',
      }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onMouseDown={(e) => {
        e.stopPropagation()
        onMouseDown?.(e, id)
      }}
    >
      {/* ── Hover message box ──────────────────────────────────────────────
          Positioned so its bottom-left corner aligns with the node's
          top-right corner. `bottom: 100%` lifts it above, `left: 100%`
          pushes it right. `whiteSpace: nowrap` + no fixed width lets it
          size exactly to the text.
      ──────────────────────────────────────────────────────────────────── */}
      {hovered && (
        <div
          style={{
            position: 'absolute',
            bottom: '100%',
            left: '100%',
            whiteSpace: 'nowrap',
            padding: '3px 7px',
            fontSize: 11,
            fontFamily: 'var(--font-family-base)',
            lineHeight: 1.4,
            fontWeight: 400,
            color: msgStyle.color,
            background: msgStyle.background,
            border: `1px solid ${msgStyle.borderColor}`,
            borderRadius: 'var(--border-radius-sm)',
            boxShadow: 'var(--shadow-light)',
            pointerEvents: 'none',
            zIndex: 100,
          }}
        >
          {msgText}
        </div>
      )}

      {/* Title Bar */}
      <div
        style={{
          height: 'var(--node-title-height)',
          background: titleBg,
          borderRadius: 'var(--border-radius-md) var(--border-radius-md) 0 0',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          paddingLeft: 'var(--spacing-sm)',
          paddingRight: 'var(--spacing-sm)',
          gap: 'var(--spacing-xs)',
        }}
      >
        <span
          style={{
            fontSize: 'var(--font-node-title-size)',
            fontWeight: 'var(--font-node-title-weight)',
            color: 'var(--color-text-primary)',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap',
            flex: 1,
          }}
        >
          {title}
        </span>
        <StateIndicator state={effectiveState} />
      </div>

      {/* Divider */}
      <div style={{ height: 1, background: 'rgba(0,0,0,0.1)' }} />

      {/* Ports */}
      <div style={{ padding: '4px 0 2px 0' }}>
        {inputPorts.map(port => (
          <Port
            key={port.id}
            portId={port.id}
            name={port.name}
            type={port.type}
            direction="input"
            value={port.value}
            isConnected={connectedPorts.has(port.id)}
            nodeState={effectiveState}
            control={port.control}
            min={port.min}
            max={port.max}
            step={port.step}
            onPortMouseDown={onPortMouseDown}
            onPortMouseUp={onPortMouseUp}
            onValueChange={onValueChange}
          />
        ))}
        {outputPorts.map(port => (
          <Port
            key={port.id}
            portId={port.id}
            name={port.name}
            type={port.type}
            direction="output"
            value={port.value}
            isConnected={connectedPorts.has(port.id)}
            nodeState={effectiveState}
            control={port.control}
            min={port.min}
            max={port.max}
            step={port.step}
            onPortMouseDown={onPortMouseDown}
            onPortMouseUp={onPortMouseUp}
            onValueChange={onValueChange}
          />
        ))}
      </div>
    </div>
  )
}
