import React from 'react'

const STATE_LABELS = {
  active:   'Active',
  inactive: 'Inactive',
  selected: 'Selected',
  frozen:   'Frozen',
  warning:  'Warning',
  error:    'Error',
}

const STATE_ICONS = {
  active:   '●',
  inactive: '○',
  selected: '◉',
  frozen:   '❄',
  warning:  '⚠',
  error:    '✕',
}

export default function StateIndicator({ state = 'active', message }) {
  return (
    <span
      className={`state-indicator state-indicator--${state}`}
      title={message || STATE_LABELS[state]}
      style={{
        fontSize: '10px',
        fontWeight: 500,
        letterSpacing: '0.02em',
        userSelect: 'none',
        opacity: state === 'active' ? 0 : 1,  // hide badge when normal active
      }}
    >
      {STATE_ICONS[state]}
    </span>
  )
}
