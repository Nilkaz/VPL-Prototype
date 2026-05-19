import React, { useState } from 'react'
import { NODE_CATEGORIES, NODE_LIBRARY, createNodeInstance } from '../data/nodeLibrary.js'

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

function TypePill({ type }) {
  return (
    <span style={{
      fontSize: 9,
      fontFamily: 'var(--font-family-mono)',
      color: TYPE_COLORS[type] || '#888',
      background: `${TYPE_COLORS[type] || '#888'}1A`,
      borderRadius: 3,
      padding: '1px 4px',
    }}>
      {type}
    </span>
  )
}

export default function Sidebar({ onAddNode }) {
  const [activeCategory, setActiveCategory] = useState('Inputs')
  const [search, setSearch] = useState('')

  const nodes = NODE_LIBRARY[activeCategory] || []
  const filtered = search.trim()
    ? nodes.filter(n => n.title.toLowerCase().includes(search.toLowerCase()))
    : nodes

  return (
    <div style={{
      width: 220,
      flexShrink: 0,
      background: 'var(--color-sidebar-bg)',
      borderRight: '1px solid var(--color-sidebar-border)',
      display: 'flex',
      flexDirection: 'column',
      overflow: 'hidden',
    }}>
      {/* Header */}
      <div style={{
        padding: '12px 12px 8px',
        borderBottom: '1px solid var(--color-sidebar-border)',
      }}>
        <div style={{
          fontSize: 11,
          fontWeight: 600,
          color: 'var(--color-text-tertiary)',
          textTransform: 'uppercase',
          letterSpacing: '0.06em',
          marginBottom: 8,
        }}>
          Node Library
        </div>
        <input
          type="text"
          placeholder="Search nodes…"
          value={search}
          onChange={e => setSearch(e.target.value)}
          style={{
            width: '100%',
            padding: '5px 8px',
            fontSize: 11,
            border: '1px solid var(--color-sidebar-border)',
            borderRadius: 'var(--border-radius-sm)',
            background: '#f9f9f9',
            color: 'var(--color-text-primary)',
            fontFamily: 'var(--font-family-base)',
          }}
        />
      </div>

      {/* Category Tabs */}
      <div style={{
        display: 'flex',
        flexWrap: 'wrap',
        gap: 4,
        padding: '8px 10px',
        borderBottom: '1px solid var(--color-sidebar-border)',
      }}>
        {NODE_CATEGORIES.map(cat => (
          <button
            key={cat}
            onClick={() => { setActiveCategory(cat); setSearch('') }}
            style={{
              fontSize: 'var(--font-category-tab-size)',
              fontWeight: 'var(--font-category-tab-weight)',
              padding: '3px 8px',
              borderRadius: 'var(--border-radius-sm)',
              background: activeCategory === cat
                ? 'var(--color-tab-active-bg)'
                : 'transparent',
              color: activeCategory === cat
                ? 'var(--color-tab-active-fg)'
                : 'var(--color-text-secondary)',
              transition: `background var(--transition-fast) var(--easing)`,
              border: '1px solid transparent',
            }}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Node List */}
      <div style={{ flex: 1, overflowY: 'auto', padding: '6px 8px' }}>
        {filtered.length === 0 && (
          <div style={{ fontSize: 11, color: 'var(--color-text-tertiary)', padding: '8px 4px' }}>
            No nodes found
          </div>
        )}
        {filtered.map(def => (
          <div
            key={def.type}
            onClick={() => onAddNode(def)}
            style={{
              padding: '7px 8px',
              marginBottom: 2,
              borderRadius: 'var(--border-radius-md)',
              cursor: 'pointer',
              border: '1px solid transparent',
              transition: 'background var(--transition-fast) var(--easing)',
            }}
            onMouseEnter={e => e.currentTarget.style.background = '#F0F0F8'}
            onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
          >
            <div style={{
              fontSize: 12,
              fontWeight: 500,
              color: 'var(--color-text-primary)',
              marginBottom: 4,
            }}>
              {def.title}
            </div>
            <div style={{ display: 'flex', gap: 3, flexWrap: 'wrap' }}>
              {def.ports.map((p, i) => (
                <span key={i} style={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                  <span style={{
                    fontSize: 8,
                    color: p.role === 'input'
                      ? 'var(--color-port-input)'
                      : 'var(--color-port-output)',
                  }}>
                    {p.role === 'input' ? '→' : '←'}
                  </span>
                  <TypePill type={p.type} />
                </span>
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* Footer hint */}
      <div style={{
        padding: '8px 12px',
        fontSize: 10,
        color: 'var(--color-text-tertiary)',
        borderTop: '1px solid var(--color-sidebar-border)',
        lineHeight: 1.5,
      }}>
        Click a node to add it to the canvas.<br/>
        Drag from output ports (right) to connect.
      </div>
    </div>
  )
}
