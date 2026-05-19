import React, { useState, useCallback } from 'react'
import Canvas from './components/Canvas.jsx'
import Sidebar from './components/Sidebar.jsx'
import { createNodeInstance } from './data/nodeLibrary.js'

// ── Seed nodes that demonstrate all 6 states ─────────────────────────────────
const SEED_NODES = [
  {
    id: 'n1',
    type: 'Number',
    title: 'Number',
    state: 'active',
    position: { x: 60, y: 60 },
    ports: [
      { id: 'n1_p0', name: 'value', type: 'Number', direction: 'output', value: '20' },
    ],
  },
  {
    id: 'n2',
    type: 'Cuboid',
    title: 'Cuboid',
    state: 'active',
    position: { x: 280, y: 50 },
    ports: [
      { id: 'n2_p0', name: 'corner_point', type: 'Point',  direction: 'input',  value: '' },
      { id: 'n2_p1', name: 'width',        type: 'Number', direction: 'input',  value: '10' },
      { id: 'n2_p2', name: 'length',       type: 'Number', direction: 'input',  value: '10' },
      { id: 'n2_p3', name: 'height',       type: 'Number', direction: 'input',  value: '10' },
      { id: 'n2_p4', name: 'cuboid_by_lengths_mesh', type: 'Cuboid', direction: 'output', value: '' },
    ],
  },
  {
    id: 'n3',
    type: 'Rotation',
    title: 'Rotation',
    state: 'warning',
    position: { x: 510, y: 80 },
    ports: [
      { id: 'n3_p0', name: 'object', type: 'Geometry', direction: 'input',  value: '' },
      { id: 'n3_p1', name: 'angle',  type: 'Number',   direction: 'input',  value: '45' },
      { id: 'n3_p2', name: 'axis',   type: 'Point',    direction: 'input',  value: '' },
      { id: 'n3_p3', name: 'output', type: 'Geometry', direction: 'output', value: '' },
    ],
  },
  {
    id: 'n4',
    type: 'Add',
    title: 'Add',
    state: 'error',
    position: { x: 60, y: 240 },
    ports: [
      { id: 'n4_p0', name: 'a',      type: 'Number', direction: 'input',  value: '' },
      { id: 'n4_p1', name: 'b',      type: 'Number', direction: 'input',  value: '' },
      { id: 'n4_p2', name: 'result', type: 'Number', direction: 'output', value: '' },
    ],
  },
  {
    id: 'n5',
    type: 'Board',
    title: 'Board',
    state: 'frozen',
    position: { x: 280, y: 280 },
    ports: [
      { id: 'n5_p0', name: 'geometry', type: 'Geometry', direction: 'input',  value: '' },
      { id: 'n5_p1', name: 'output',   type: 'Board',    direction: 'output', value: '3 items' },
    ],
  },
  {
    id: 'n6',
    type: 'Offset',
    title: 'Offset',
    state: 'inactive',
    position: { x: 510, y: 290 },
    ports: [
      { id: 'n6_p0', name: 'geometry',        type: 'Geometry', direction: 'input',  value: '' },
      { id: 'n6_p1', name: 'distance',        type: 'Number',   direction: 'input',  value: '5' },
      { id: 'n6_p2', name: 'offset_geometry', type: 'Geometry', direction: 'output', value: '' },
    ],
  },
]

const SEED_CONNECTIONS = [
  { id: 'c1', fromPortId: 'n1_p0', toPortId: 'n2_p1' },
]

let _connId = 10

export default function App() {
  const [nodes,       setNodes]       = useState(SEED_NODES)
  const [connections, setConnections] = useState(SEED_CONNECTIONS)
  const [selectedId,  setSelectedId]  = useState(null)
  const [contextMenu, setContextMenu] = useState(null)  // { x, y, nodeId }

  // ── Handlers ───────────────────────────────────────────────────────────────

  const handleNodeSelect = useCallback((id) => {
    setSelectedId(id)
    setContextMenu(null)
  }, [])

  const handleNodeMove = useCallback((nodeId, newPos) => {
    setNodes(prev => prev.map(n => n.id === nodeId ? { ...n, position: newPos } : n))
  }, [])

  const handleConnectionCreate = useCallback(({ fromPortId, toPortId }) => {
    // Remove any existing connection to the same input port
    setConnections(prev => [
      ...prev.filter(c => c.toPortId !== toPortId),
      { id: `c${++_connId}`, fromPortId, toPortId },
    ])
  }, [])

  const handleConnectionRemove = useCallback((connId) => {
    setConnections(prev => prev.filter(c => c.id !== connId))
  }, [])

  const handleValueChange = useCallback((portId, newVal) => {
    setNodes(prev => prev.map(n => ({
      ...n,
      ports: n.ports.map(p => p.id === portId ? { ...p, value: newVal } : p),
    })))
  }, [])

  const handleAddNode = useCallback((def) => {
    const offset = 80 + nodes.length * 20
    const instance = createNodeInstance(def, { x: offset, y: offset })
    setNodes(prev => [...prev, instance])
    setSelectedId(instance.id)
  }, [nodes.length])

  const handleDeleteNode = useCallback((nodeId) => {
    const node = nodes.find(n => n.id === nodeId)
    if (!node) return
    const portIds = new Set(node.ports.map(p => p.id))
    setConnections(prev => prev.filter(c => !portIds.has(c.fromPortId) && !portIds.has(c.toPortId)))
    setNodes(prev => prev.filter(n => n.id !== nodeId))
    setSelectedId(null)
  }, [nodes])

  const handleSetState = useCallback((nodeId, state) => {
    setNodes(prev => prev.map(n => n.id === nodeId ? { ...n, state } : n))
    setContextMenu(null)
  }, [])

  // Right-click context menu on node
  const handleNodeContextMenu = useCallback((e, nodeId) => {
    e.preventDefault()
    e.stopPropagation()
    setSelectedId(nodeId)
    setContextMenu({ x: e.clientX, y: e.clientY, nodeId })
  }, [])

  // Keyboard shortcuts
  React.useEffect(() => {
    function onKey(e) {
      if (e.key === 'Delete' || e.key === 'Backspace') {
        if (selectedId && document.activeElement.tagName !== 'INPUT') {
          handleDeleteNode(selectedId)
        }
      }
      if (e.key === 'Escape') {
        setSelectedId(null)
        setContextMenu(null)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [selectedId, handleDeleteNode])

  // Dismiss context menu on outside click
  React.useEffect(() => {
    if (!contextMenu) return
    const dismiss = () => setContextMenu(null)
    window.addEventListener('mousedown', dismiss)
    return () => window.removeEventListener('mousedown', dismiss)
  }, [contextMenu])

  // ── Render ─────────────────────────────────────────────────────────────────
  return (
    <div
      style={{ display: 'flex', height: '100%', width: '100%', overflow: 'hidden' }}
      onContextMenu={(e) => {
        // Check if click was on a node
        const nodeEl = e.target.closest('.node-card')
        if (nodeEl) {
          const nodeId = [...nodes].find(n => {
            const el = document.querySelector(`[data-node-id="${n.id}"]`)
            return el && el.contains(e.target)
          })?.id
          if (nodeId) handleNodeContextMenu(e, nodeId)
          else e.preventDefault()
        }
      }}
    >
      {/* Sidebar */}
      <Sidebar onAddNode={handleAddNode} />

      {/* Canvas */}
      <Canvas
        nodes={nodes}
        connections={connections}
        selectedNodeId={selectedId}
        onNodeSelect={handleNodeSelect}
        onNodeMove={handleNodeMove}
        onConnectionCreate={handleConnectionCreate}
        onConnectionRemove={handleConnectionRemove}
        onValueChange={handleValueChange}
      />

      {/* Context Menu */}
      {contextMenu && (
        <div
          style={{
            position: 'fixed',
            left: contextMenu.x,
            top:  contextMenu.y,
            background: 'white',
            border: '1px solid #ddd',
            borderRadius: 'var(--border-radius-md)',
            boxShadow: 'var(--shadow-medium)',
            zIndex: 1000,
            minWidth: 160,
            fontSize: 12,
            overflow: 'hidden',
          }}
          onMouseDown={e => e.stopPropagation()}
        >
          {[
            { label: '⚡  Set Active',   action: () => handleSetState(contextMenu.nodeId, 'active') },
            { label: '⬜  Set Inactive', action: () => handleSetState(contextMenu.nodeId, 'inactive') },
            { label: '❄   Freeze',       action: () => handleSetState(contextMenu.nodeId, 'frozen') },
            { label: '⚠   Set Warning',  action: () => handleSetState(contextMenu.nodeId, 'warning') },
            { label: '✕   Set Error',    action: () => handleSetState(contextMenu.nodeId, 'error') },
            null, // separator
            { label: '🗑  Delete',       action: () => { handleDeleteNode(contextMenu.nodeId); setContextMenu(null) }, danger: true },
          ].map((item, i) =>
            item === null
              ? <div key={`sep-${i}`} style={{ height: 1, background: '#eee', margin: '3px 0' }} />
              : (
                <button
                  key={item.label}
                  onClick={item.action}
                  style={{
                    display: 'block',
                    width: '100%',
                    textAlign: 'left',
                    padding: '7px 14px',
                    fontSize: 12,
                    color: item.danger ? '#D0021B' : 'var(--color-text-primary)',
                    background: 'none',
                    border: 'none',
                    cursor: 'pointer',
                    fontFamily: 'var(--font-family-base)',
                  }}
                  onMouseEnter={e => e.currentTarget.style.background = '#F0F0F8'}
                  onMouseLeave={e => e.currentTarget.style.background = 'none'}
                >
                  {item.label}
                </button>
              )
          )}
        </div>
      )}
    </div>
  )
}
