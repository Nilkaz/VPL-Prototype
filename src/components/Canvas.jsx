import React, { useRef, useState, useCallback, useEffect } from 'react'
import NodeCard from './NodeCard.jsx'
import Connection from './Connection.jsx'

const GRID_SIZE = 10

function snapToGrid(v) {
  return Math.round(v / GRID_SIZE) * GRID_SIZE
}

/**
 * Given a node and a portId, return the canvas-space centre of that port dot.
 * Port layout:  title(24) + divider(1) + top-padding(4) + portIndex * (18+4)
 * The dot is centred at y+9 within its 18px row.
 * Input ports: x = node.x + 8  (left edge)
 * Output ports: x = node.x + 160 - 8
 */
function getPortPosition(node, portId) {
  if (!node) return null
  const { ports = [], position } = node
  const inputPorts  = ports.filter(p => p.direction === 'input')
  const outputPorts = ports.filter(p => p.direction === 'output')
  const port = ports.find(p => p.id === portId)
  if (!port) return null

  const isInput = port.direction === 'input'
  const list = isInput ? inputPorts : outputPorts
  const idx  = list.findIndex(p => p.id === portId)

  const yBase = position.y + 24 + 1 + 4   // title + divider + padding
  const y = yBase + idx * (18 + 4) + 9    // port row centre

  const x = isInput
    ? position.x + 8
    : position.x + 160 - 8

  return { x, y }
}

// Validate connection type compatibility
const COMPATIBLE = {
  Number:   ['Number'],
  Point:    ['Point'],
  Cuboid:   ['Cuboid'],
  Geometry: ['Geometry', 'Cuboid'],
  Array:    ['Array'],
  Board:    ['Board', 'Geometry', 'Cuboid', 'Point', 'Number'],
  Dynamic:  '*',
}
function isCompatible(fromType, toType) {
  if (fromType === toType) return true
  const compat = COMPATIBLE[toType]
  if (compat === '*') return true
  return Array.isArray(compat) && compat.includes(fromType)
}

export default function Canvas({
  nodes,
  connections,
  selectedNodeId,
  onNodeSelect,
  onNodeMove,
  onConnectionCreate,
  onConnectionRemove,
  onValueChange,
}) {
  const svgRef   = useRef()
  const outerRef = useRef()

  // Pan / zoom
  const [pan,  setPan]  = useState({ x: 0, y: 0 })
  const [zoom, setZoom] = useState(1)

  // Node dragging
  const dragging = useRef(null)  // { nodeId, startMouse, startPos }

  // Connection dragging
  const [dragConn, setDragConn] = useState(null)  // { fromPortId, fromNodeId, cursorPos, valid }
  const dragConnRef = useRef(null)

  // Hovered connection
  const [hoveredConn, setHoveredConn] = useState(null)

  // Canvas panning
  const panning = useRef(null)  // { startMouse, startPan }

  // Build lookup maps
  const nodeById = Object.fromEntries(nodes.map(n => [n.id, n]))
  const portToNode = {}
  nodes.forEach(n => n.ports?.forEach(p => { portToNode[p.id] = n.id }))

  // Which ports are connected
  const connectedPorts = new Set()
  connections.forEach(c => {
    connectedPorts.add(c.fromPortId)
    connectedPorts.add(c.toPortId)
  })

  // Convert SVG-space point to canvas (world) coords
  function svgToWorld(svgX, svgY) {
    return {
      x: (svgX - pan.x) / zoom,
      y: (svgY - pan.y) / zoom,
    }
  }

  // Convert client mouse to SVG space
  function clientToSvg(e) {
    const rect = svgRef.current.getBoundingClientRect()
    return {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    }
  }

  // ── Handlers ──────────────────────────────────────────────

  const handleCanvasMouseDown = useCallback((e) => {
    if (e.button === 1 || (e.button === 0 && e.altKey)) {
      // Middle-click or Alt+drag → pan
      e.preventDefault()
      panning.current = { startMouse: { x: e.clientX, y: e.clientY }, startPan: { ...pan } }
      return
    }
    if (e.button === 0) {
      onNodeSelect(null)
    }
  }, [pan, onNodeSelect])

  const handleNodeMouseDown = useCallback((e, nodeId) => {
    e.stopPropagation()
    onNodeSelect(nodeId)
    const node = nodeById[nodeId]
    if (!node) return
    const svgPt = clientToSvg(e)
    const worldPt = svgToWorld(svgPt.x, svgPt.y)
    dragging.current = {
      nodeId,
      startMouse: worldPt,
      startPos:   { ...node.position },
    }
  }, [nodeById, pan, zoom])

  const handlePortMouseDown = useCallback((e, portId, direction) => {
    e.stopPropagation()
    if (direction !== 'output') return   // only drag from outputs
    const nodeId = portToNode[portId]
    const svgPt  = clientToSvg(e)
    const conn = { fromPortId: portId, fromNodeId: nodeId, cursorPos: svgPt, valid: null }
    setDragConn(conn)
    dragConnRef.current = conn
  }, [portToNode])

  const handlePortMouseUp = useCallback((e, portId, direction) => {
    e.stopPropagation()
    const dc = dragConnRef.current
    if (!dc) return
    if (direction !== 'input') { setDragConn(null); dragConnRef.current = null; return }

    const fromPort = nodes.flatMap(n => n.ports).find(p => p.id === dc.fromPortId)
    const toPort   = nodes.flatMap(n => n.ports).find(p => p.id === portId)
    if (!fromPort || !toPort) { setDragConn(null); dragConnRef.current = null; return }

    // Prevent connecting same node to itself
    const toNodeId = portToNode[portId]
    if (toNodeId === dc.fromNodeId) { setDragConn(null); dragConnRef.current = null; return }

    const valid = isCompatible(fromPort.type, toPort.type)
    if (valid) {
      onConnectionCreate({ fromPortId: dc.fromPortId, toPortId: portId })
    }
    setDragConn(null)
    dragConnRef.current = null
  }, [nodes, portToNode, onConnectionCreate])

  useEffect(() => {
    function onMouseMove(e) {
      // Node drag
      if (dragging.current) {
        const svgPt   = clientToSvg(e)
        const worldPt = svgToWorld(svgPt.x, svgPt.y)
        const dx = worldPt.x - dragging.current.startMouse.x
        const dy = worldPt.y - dragging.current.startMouse.y
        onNodeMove(dragging.current.nodeId, {
          x: snapToGrid(dragging.current.startPos.x + dx),
          y: snapToGrid(dragging.current.startPos.y + dy),
        })
      }

      // Connection drag preview
      if (dragConnRef.current) {
        const svgPt = clientToSvg(e)
        const updated = { ...dragConnRef.current, cursorPos: svgPt }
        dragConnRef.current = updated
        setDragConn({ ...updated })
      }

      // Canvas pan
      if (panning.current) {
        const dx = e.clientX - panning.current.startMouse.x
        const dy = e.clientY - panning.current.startMouse.y
        setPan({
          x: panning.current.startPan.x + dx,
          y: panning.current.startPan.y + dy,
        })
      }
    }

    function onMouseUp() {
      dragging.current = null
      if (dragConnRef.current) {
        setDragConn(null)
        dragConnRef.current = null
      }
      panning.current = null
    }

    window.addEventListener('mousemove', onMouseMove)
    window.addEventListener('mouseup', onMouseUp)
    return () => {
      window.removeEventListener('mousemove', onMouseMove)
      window.removeEventListener('mouseup', onMouseUp)
    }
  }, [pan, zoom, onNodeMove])

  // Zoom on wheel
  const handleWheel = useCallback((e) => {
    e.preventDefault()
    const delta  = e.deltaY < 0 ? 1.1 : 0.9
    const newZoom = Math.min(2, Math.max(0.3, zoom * delta))
    const svgPt  = clientToSvg(e)
    // Zoom towards cursor
    setPan(prev => ({
      x: svgPt.x - (svgPt.x - prev.x) * (newZoom / zoom),
      y: svgPt.y - (svgPt.y - prev.y) * (newZoom / zoom),
    }))
    setZoom(newZoom)
  }, [zoom])

  useEffect(() => {
    const el = svgRef.current
    if (!el) return
    el.addEventListener('wheel', handleWheel, { passive: false })
    return () => el.removeEventListener('wheel', handleWheel)
  }, [handleWheel])

  // ── Grid pattern ─────────────────────────────────────────
  const gridPatternId = 'vpl-grid'
  const minorSize  = GRID_SIZE
  const majorSize  = GRID_SIZE * 10

  // ── Render ───────────────────────────────────────────────
  return (
    <div
      ref={outerRef}
      style={{
        flex: 1,
        position: 'relative',
        overflow: 'hidden',
        background: 'var(--color-canvas-bg)',
      }}
    >
      {/* SVG layer for connections + grid */}
      <svg
        ref={svgRef}
        style={{
          position: 'absolute',
          inset: 0,
          width: '100%',
          height: '100%',
          cursor: dragConn ? 'crosshair' : 'default',
        }}
        onMouseDown={handleCanvasMouseDown}
      >
        <defs>
          <pattern id={gridPatternId} x={pan.x % (majorSize * zoom)} y={pan.y % (majorSize * zoom)}
            width={majorSize * zoom} height={majorSize * zoom} patternUnits="userSpaceOnUse">
            {/* minor grid */}
            <path
              d={`M ${minorSize * zoom} 0 L 0 0 0 ${minorSize * zoom}`}
              fill="none"
              stroke="var(--color-grid-minor)"
              strokeWidth={0.5}
            />
            {/* major grid */}
            <path
              d={`M ${majorSize * zoom} 0 L 0 0 0 ${majorSize * zoom}`}
              fill="none"
              stroke="var(--color-grid-major)"
              strokeWidth={1}
            />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill={`url(#${gridPatternId})`} />

        {/* World-space group */}
        <g transform={`translate(${pan.x}, ${pan.y}) scale(${zoom})`}>
          {/* Connections */}
          {connections.map(conn => {
            const fromNode = nodeById[portToNode[conn.fromPortId]]
            const toNode   = nodeById[portToNode[conn.toPortId]]
            const fromPos  = getPortPosition(fromNode, conn.fromPortId)
            const toPos    = getPortPosition(toNode,   conn.toPortId)
            return (
              <Connection
                key={conn.id}
                id={conn.id}
                fromPos={fromPos}
                toPos={toPos}
                isValid={true}
                isHovered={hoveredConn === conn.id}
                onMouseEnter={() => setHoveredConn(conn.id)}
                onMouseLeave={() => setHoveredConn(null)}
                onDoubleClick={() => onConnectionRemove(conn.id)}
              />
            )
          })}

          {/* Drag-preview connection */}
          {dragConn && (() => {
            const fromNode = nodeById[dragConn.fromNodeId]
            const fromPos  = getPortPosition(fromNode, dragConn.fromPortId)
            if (!fromPos) return null
            // cursor in world space
            const worldCursor = svgToWorld(dragConn.cursorPos.x, dragConn.cursorPos.y)
            return (
              <Connection
                fromPos={fromPos}
                toPos={worldCursor}
                isValid={dragConn.valid !== false}
                isDragging
              />
            )
          })()}
        </g>
      </svg>

      {/* HTML layer for nodes (positioned absolutely, transformed) */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          pointerEvents: 'none',
        }}
      >
        <div
          style={{
            position: 'absolute',
            transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
            transformOrigin: '0 0',
            pointerEvents: 'all',
          }}
        >
          {nodes.map(node => (
            <NodeCard
              key={node.id}
              node={node}
              isSelected={selectedNodeId === node.id}
              connectedPorts={connectedPorts}
              onMouseDown={handleNodeMouseDown}
              onPortMouseDown={handlePortMouseDown}
              onPortMouseUp={handlePortMouseUp}
              onValueChange={onValueChange}
            />
          ))}
        </div>
      </div>

      {/* Zoom indicator */}
      <div style={{
        position: 'absolute',
        bottom: 12,
        right: 16,
        fontSize: 11,
        color: 'var(--color-text-tertiary)',
        background: 'rgba(255,255,255,0.85)',
        padding: '2px 7px',
        borderRadius: 'var(--border-radius-sm)',
        boxShadow: 'var(--shadow-light)',
        pointerEvents: 'none',
      }}>
        {Math.round(zoom * 100)}%
      </div>

      {/* Hint */}
      {nodes.length === 0 && (
        <div style={{
          position: 'absolute',
          inset: 0,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 8,
          color: 'var(--color-text-tertiary)',
          pointerEvents: 'none',
        }}>
          <span style={{ fontSize: 14 }}>Start by dragging a node from the Inputs category</span>
        </div>
      )}
    </div>
  )
}
