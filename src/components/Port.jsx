import React, { useRef } from 'react'

const TYPE_COLORS = {
  Number:   '#4A90E2',
  Point:    '#7ED321',
  Cuboid:   '#9B59B6',
  Rotation: '#E67E22',
  Array:    '#1ABC9C',
  Geometry: '#E74C3C',
  Boolean:  '#F39C12',
  Board:    '#2ECC71',
  Code:     '#95A5A6',
  Dynamic:  '#BDC3C7',
}

function getTypeColor(type) {
  return TYPE_COLORS[type] || '#888'
}

export default function Port({
  portId,
  name,
  type,
  direction,   // 'input' | 'output'
  value,
  isConnected,
  nodeState,
  control,
  min,
  max,
  step,
  onPortMouseDown,   // (e, portId, direction) => void
  onPortMouseUp,     // (e, portId, direction) => void
  onValueChange,     // (portId, newVal) => void
}) {
  const isInput = direction === 'input'
  const isDisabled = nodeState === 'inactive' || nodeState === 'frozen'
  const dotColor = getTypeColor(type)

  const [editing, setEditing] = React.useState(false)
  const [draft, setDraft] = React.useState(value ?? '')
  const inputRef = useRef()

  const startEdit = () => {
    if (isDisabled || isConnected || !isInput) return
    setDraft(value ?? '')
    setEditing(true)
    setTimeout(() => inputRef.current?.select(), 10)
  }

  const commitEdit = () => {
    setEditing(false)
    onValueChange?.(portId, draft)
  }

  const dot = (
    <svg
      width={16}
      height={16}
      style={{ flexShrink: 0, cursor: 'crosshair', overflow: 'visible' }}
      onMouseDown={(e) => {
        e.stopPropagation()
        onPortMouseDown?.(e, portId, direction)
      }}
      onMouseUp={(e) => {
        e.stopPropagation()
        onPortMouseUp?.(e, portId, direction)
      }}
    >
      {/* hit target */}
      <circle cx={8} cy={8} r={8} fill="transparent" />
      {/* visible dot */}
      <circle
        cx={8}
        cy={8}
        r={4}
        fill={isConnected ? dotColor : 'white'}
        stroke={dotColor}
        strokeWidth={1.5}
        style={{ transition: 'r var(--transition-fast) var(--easing)' }}
      />
    </svg>
  )

  const label = (
    <span
      style={{
        fontSize: 'var(--font-port-label-size)',
        fontWeight: 'var(--font-port-label-weight)',
        color: isDisabled ? 'var(--color-text-tertiary)' : 'var(--color-text-secondary)',
        whiteSpace: 'nowrap',
        overflow: 'hidden',
        textOverflow: 'ellipsis',
        maxWidth: 70,
        userSelect: 'none',
      }}
      title={`${name} (${type})`}
    >
      {name}
    </span>
  )

  const isSlider = control === 'slider' && type === 'Number'
  const sliderValue = Number(value ?? 0)

  const valueDisplay = isSlider ? (
    <div style={{ display: 'flex', alignItems: 'center', gap: 6, minWidth: 110 }}>
      <input
        type="range"
        min={min ?? 0}
        max={max ?? 100}
        step={step ?? 1}
        value={sliderValue}
        onChange={(e) => onValueChange?.(portId, e.target.value)}
        disabled={isDisabled}
        style={{ width: 100, height: 20 }}
      />
      <span
        style={{
          fontSize: 'var(--font-input-value-size)',
          fontFamily: 'var(--font-family-mono)',
          color: 'var(--color-text-primary)',
          minWidth: 28,
          textAlign: 'right',
          userSelect: 'none',
        }}
      >
        {sliderValue}
      </span>
    </div>
  ) : isInput ? (
    <span
      style={{
        fontSize: 'var(--font-input-value-size)',
        fontFamily: 'var(--font-family-mono)',
        color: 'var(--color-text-tertiary)',
        minWidth: 28,
        textAlign: 'left',
        padding: '0 2px',
        userSelect: 'none',
      }}
    >
      {value ?? ''}
    </span>
  ) : (
    <span
      style={{
        fontSize: 'var(--font-input-value-size)',
        fontFamily: 'var(--font-family-mono)',
        color: 'var(--color-text-tertiary)',
        minWidth: 28,
        textAlign: 'left',
        padding: '0 2px',
        userSelect: 'none',
      }}
    >
      {value ?? ''}
    </span>
  )

  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        height: 'var(--node-port-height)',
        gap: 'var(--spacing-xs)',
        flexDirection: isInput ? 'row' : 'row-reverse',
        paddingLeft: isInput ? 0 : 'var(--spacing-xs)',
        paddingRight: isInput ? 'var(--spacing-xs)' : 0,
        marginBottom: 'var(--port-spacing)',
      }}
    >
      {dot}
      {label}
      <div style={{ flex: 1 }} />
      {valueDisplay}
    </div>
  )
}
