import React from 'react'

/**
 * Renders a quadratic Bezier connection between two port positions.
 * Positions are in canvas (unscaled) coordinates.
 */
export default function Connection({
  id,
  fromPos,   // { x, y }
  toPos,     // { x, y }
  isValid = true,
  isHovered = false,
  isDragging = false,    // in-progress drag preview
  onMouseEnter,
  onMouseLeave,
  onDoubleClick,
}) {
  if (!fromPos || !toPos) return null

  const dx = toPos.x - fromPos.x
  const cpOffset = Math.max(Math.abs(dx) * 0.5, 60)

  const cp1x = fromPos.x + cpOffset
  const cp1y = fromPos.y
  const cp2x = toPos.x - cpOffset
  const cp2y = toPos.y

  const d = `M ${fromPos.x} ${fromPos.y} C ${cp1x} ${cp1y}, ${cp2x} ${cp2y}, ${toPos.x} ${toPos.y}`

  let stroke = isValid ? '#4A90E2' : '#D0021B'
  if (isHovered) stroke = '#7CB342'
  if (isDragging && !isValid) stroke = '#D0021B'

  const strokeWidth = isHovered ? 2.5 : 2
  const strokeDasharray = isDragging && !isValid ? '5 3' : undefined

  return (
    <g
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
      onDoubleClick={onDoubleClick}
      style={{ cursor: 'pointer' }}
    >
      {/* Wide invisible hit area */}
      <path d={d} fill="none" stroke="transparent" strokeWidth={10} />
      {/* Visible line */}
      <path
        d={d}
        fill="none"
        stroke={stroke}
        strokeWidth={strokeWidth}
        strokeDasharray={strokeDasharray}
        strokeLinecap="round"
        style={{ transition: `stroke var(--transition-fast) var(--easing), stroke-width var(--transition-fast) var(--easing)` }}
      />
    </g>
  )
}
