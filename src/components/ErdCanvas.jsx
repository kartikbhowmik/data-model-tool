import { generateJunctionTables } from '../utils/generateJunctionTables'

import dagre from '@dagrejs/dagre'

import {
  ReactFlow,
  ReactFlowProvider,
  Background,
  Controls,
  MiniMap,
  MarkerType,
  Handle,
  Position,
  BaseEdge,
  EdgeLabelRenderer,
  getSmoothStepPath,
  useReactFlow,
  useNodesState,
  useEdgesState,
  getNodesBounds,
  useNodes,
} from '@xyflow/react'

import '@xyflow/react/dist/style.css'

// import { useCallback, useEffect } from 'react'

// import { useCallback, useEffect, useState } from 'react'
import { useCallback, useEffect, useState, useRef } from 'react'

import {
  Workflow,
  Maximize,
  WandSparkles,
  Download,
  Maximize2,
  Minimize2,
  Lock,
  LockOpen,
  Map as MapIcon,
} from 'lucide-react'


import { Icon } from '@iconify/react'


import { toCanvas } from 'html-to-image'

// Relationship labels
const cardinalityLabels = {
  'one-to-many': '1 : N',
  'many-to-one': 'N : 1',
  'one-to-one': '1 : 1',
  'many-to-many': 'N : M',
}

// Custom table node

function TableNode({ data }) {
  const tableColor = data.isJunctionTable
    ? '#16a34a'
    : data.color || '#64748b'

  return (
    <div
      title={
        data.isJunctionTable
          ? 'Auto-generated junction table from a many-to-many relationship'
          : data.name
      }
      className="w-60 overflow-hidden rounded-lg bg-[#111827] text-left shadow-xl"
      style={{
        border: `1px solid ${tableColor}`,
      }}
    >
      {/* Table header */}
      <div
        className="border-b px-3 py-2 font-semibold"
        style={{
          borderColor: tableColor,
          color: tableColor,
          backgroundColor: '#1e293b',
        }}
      >
        <div className="flex items-center justify-between gap-2">
          <span className="min-w-0 truncate">
            <Icon
              icon={
                data.icon?.includes(':')
                  ? data.icon
                  : `lucide:${data.icon || 'database'}`
              }
              width="18"
              height="18"
              className="mr-2 inline-block"
              style={{ verticalAlign: 'middle' }}
            />
            {data.name}
          </span>

          {data.isJunctionTable && (
            <span className="shrink-0 rounded bg-green-500/15 px-1.5 py-0.5 text-[9px] font-bold text-green-400">
              AUTO
            </span>
          )}
        </div>
      </div>

      {/* Columns */}
      <div className="py-1">
        {data.columns.map((column) => (
          <div
            key={column.id}
            className="relative flex items-center justify-between gap-2 px-3 py-2 text-xs hover:bg-slate-800"
          >
            {/* Left handle */}
            <Handle
              type="target"
              position={Position.Left}
              id={`${column.id}-target`}
              style={{
                background: 'transparent',
                width: 32,
                height: 32,
                left: 16,
                top: '50%',
                borderRadius: '1%',
                zIndex: 20,
                cursor: 'crosshair',
              }}
            />

            {/* Column name and key indicators */}
            <div className="flex min-w-0 items-center gap-1.5">
              {column.pk && (
                <span
                  title="Primary Key"
                  className="rounded bg-amber-500/15 px-1 py-0.5 text-[9px] font-bold text-amber-400"
                >
                  PK
                </span>
              )}

              {column.unique && !column.pk && (
                <span
                  title="Unique"
                  className="text-purple-400"
                >
                  ◆
                </span>
              )}

              {column.ref && (
                <span
                  title={`Foreign Key: ${column.ref}`}
                  className="rounded bg-blue-500/15 px-1 py-0.5 text-[9px] font-bold text-blue-400"
                >
                  FK
                </span>
              )}

              <span className="truncate text-slate-200">
                {column.name}
              </span>
            </div>

            {/* Column type */}
            <span className="shrink-0 text-slate-500">
              {column.type}
            </span>

            {/* Right handle */}
            <Handle
              type="source"
              position={Position.Right}
              id={`${column.id}-source`}
              style={{
                background: 'transparent',
                width: 32,
                height: 32,
                right: 16,
                top: '50%',
                borderRadius: '1%',
                zIndex: 20,
                cursor: 'crosshair',
              }}
            />
          </div>
        ))}

        {data.columns.length === 0 && (
          <p className="px-3 py-3 text-xs text-slate-500">
            No columns
          </p>
        )}
      </div>
    </div>
  )
}




function findObstacleAwarePath(
  start,
  end,
  obstacles,
  sourcePosition = 'right',
  targetPosition = 'left'
) {
  const GRID = 20
  const CLEARANCE = 20
  const LEAD_DISTANCE = 40

  const getDirection = (position) => {
    switch (position) {
      case 'left':
        return { x: -1, y: 0 }
      case 'right':
        return { x: 1, y: 0 }
      case 'top':
        return { x: 0, y: -1 }
      case 'bottom':
        return { x: 0, y: 1 }
      default:
        return { x: 1, y: 0 }
    }
  }

  const sourceDirection = getDirection(sourcePosition)
  const targetDirection = getDirection(targetPosition)

  // Move away from the connected table handles.
  const startLead = {
    x: start.x + sourceDirection.x * LEAD_DISTANCE,
    y: start.y + sourceDirection.y * LEAD_DISTANCE,
  }

  const endLead = {
    x: end.x + targetDirection.x * LEAD_DISTANCE,
    y: end.y + targetDirection.y * LEAD_DISTANCE,
  }

  const toGrid = (point) => ({
    x: Math.round(point.x / GRID),
    y: Math.round(point.y / GRID),
  })

  const startGrid = toGrid(startLead)
  const endGrid = toGrid(endLead)

  const key = (point) => `${point.x},${point.y}`

  const blocked = (point) => {
    const x = point.x * GRID
    const y = point.y * GRID

    return obstacles.some((obstacle) =>
      x >= obstacle.left - CLEARANCE &&
      x <= obstacle.right + CLEARANCE &&
      y >= obstacle.top - CLEARANCE &&
      y <= obstacle.bottom + CLEARANCE
    )
  }

  const heuristic = (a, b) =>
    Math.abs(a.x - b.x) + Math.abs(a.y - b.y)

  const open = [startGrid]
  const cameFrom = new Map()
  const gScore = new Map([[key(startGrid), 0]])
  const fScore = new Map([
    [key(startGrid), heuristic(startGrid, endGrid)],
  ])

  const directions = [
    { x: 1, y: 0 },
    { x: -1, y: 0 },
    { x: 0, y: 1 },
    { x: 0, y: -1 },
  ]

  let iterations = 0
  const MAX_ITERATIONS = 15000

  while (open.length && iterations < MAX_ITERATIONS) {
    iterations++

    open.sort(
      (a, b) =>
        (fScore.get(key(a)) ?? Infinity) -
        (fScore.get(key(b)) ?? Infinity)
    )

    const current = open.shift()
    const currentKey = key(current)

    if (currentKey === key(endGrid)) {
      const gridPath = [current]
      let pathKey = currentKey

      while (cameFrom.has(pathKey)) {
        const previous = cameFrom.get(pathKey)
        gridPath.unshift(previous)
        pathKey = key(previous)
      }

      const gridPoints = gridPath.map((point) => ({
        x: point.x * GRID,
        y: point.y * GRID,
      }))

      // Connect the exact lead points to the grid using
      // orthogonal segments rather than diagonal lines.
      const startGridPoint = gridPoints[0]
      const endGridPoint = gridPoints[gridPoints.length - 1]

      return [
        startLead,
        { x: startGridPoint.x, y: startLead.y },
        ...gridPoints,
        { x: endGridPoint.x, y: endLead.y },
        endLead,
      ]
    }

    for (const direction of directions) {
      const neighbor = {
        x: current.x + direction.x,
        y: current.y + direction.y,
      }

      const neighborKey = key(neighbor)

      if (
        blocked(neighbor) &&
        neighborKey !== key(endGrid)
      ) {
        continue
      }

      const tentativeG =
        (gScore.get(currentKey) ?? Infinity) + 1

      if (tentativeG < (gScore.get(neighborKey) ?? Infinity)) {
        cameFrom.set(neighborKey, current)
        gScore.set(neighborKey, tentativeG)
        fScore.set(
          neighborKey,
          tentativeG + heuristic(neighbor, endGrid)
        )

        if (!open.some((point) => key(point) === neighborKey)) {
          open.push(neighbor)
        }
      }
    }
  }

  return null
}



function RelationshipEdge({
  id,
  source,
  target,
  sourceX,
  sourceY,
  targetX,
  targetY,
  sourcePosition,
  targetPosition,
  data,
  style,
  label,
}) {
  const nodes = useNodes()

  /*console.log('Relationship routing:', {
  source,
  target,
  totalNodes: nodes.length,
  tableNodes: nodes.filter((node) => node.type === 'table').length,
})*/

  const obstacles = nodes
  .filter((node) => {
    return (
      node.type === 'table' &&
      node.id !== source &&
      node.id !== target
    )
  })
  .map((node) => {
    const position = node.positionAbsolute || node.position

    const width = node.measured?.width || node.width || 240
    const height = node.measured?.height || node.height

    if (!height) return null

    return {
      left: position.x,
      top: position.y,
      right: position.x + width,
      bottom: position.y + height,
    }
  })
  .filter(Boolean)

 // console.log('Detected obstacles:', obstacles)

 
const [smoothPath, smoothLabelX, smoothLabelY] = getSmoothStepPath({
  sourceX,
  sourceY,
  sourcePosition,
  targetX,
  targetY,
  targetPosition,
  borderRadius: 12,
  offset: 30,
})

let edgePath = smoothPath
let labelX = smoothLabelX
let labelY = smoothLabelY

try {
  if (obstacles.length > 0) {
    const routedPoints = findObstacleAwarePath(
  { x: sourceX, y: sourceY },
  { x: targetX, y: targetY },
  obstacles,
  sourcePosition,
  targetPosition
)

    console.log('A* routing result:', {
  found: Boolean(routedPoints),
  points: routedPoints?.length || 0,
  obstacles: obstacles.length,
})

    if (routedPoints && routedPoints.length > 1) {
      const points = [
        { x: sourceX, y: sourceY },
        ...routedPoints,
        { x: targetX, y: targetY },
      ]

      // Remove unnecessary points on straight sections.
      const simplified = points.filter((point, index) => {
        if (index === 0 || index === points.length - 1) {
          return true
        }

        const previous = points[index - 1]
        const next = points[index + 1]

        const sameX =
          Math.abs(point.x - previous.x) < 0.1 &&
          Math.abs(point.x - next.x) < 0.1

        const sameY =
          Math.abs(point.y - previous.y) < 0.1 &&
          Math.abs(point.y - next.y) < 0.1

        return !sameX && !sameY
      })

      edgePath = simplified
        .map((point, index) =>
          `${index === 0 ? 'M' : 'L'} ${point.x},${point.y}`
        )
        .join(' ')

      const middle = simplified[
        Math.floor(simplified.length / 2)
      ]

      labelX = middle.x
      labelY = middle.y
    }
  }
} catch (error) {
  console.error('Relationship routing failed:', error)
  console.error('Routing details:', {
    source,
    target,
    sourceX,
    sourceY,
    targetX,
    targetY,
    obstacles,
  })
}
  
  const color = style?.stroke || '#94a3b8'

const edgeStyle = {
  ...style,
  stroke: color,
  strokeWidth: 2,
  opacity: 0.9,
}

  function Cardinality({ type, x, y, reverse = false }) {
    return (
      <g
        transform={`translate(${x}, ${y}) rotate(${reverse ? 180 : 0})`}
        fill="none"
        stroke={color}
        strokeWidth="2"
        strokeLinecap="round"
      >
        {type === 'one' ? (
          <>
            <path d="M 0 -6 L 0 6" />
            <path d="M 4 -6 L 4 6" />
          </>
        ) : (
          <>
            <path d="M 0 0 L 12 -7" />
            <path d="M 0 0 L 12 0" />
            <path d="M 0 0 L 12 7" />
          </>
        )}
      </g>
    )
  }

  const markers = data?.markers || {
    source: 'one',
    target: 'many',
  }

  return (
    <>
      <BaseEdge
        id={id}
        path={edgePath}
        style={edgeStyle}
      />

      <EdgeLabelRenderer>
  <>
    {[ 
      { type: markers.source, x: sourceX, y: sourceY, reverse: true },
      { type: markers.target, x: targetX, y: targetY, reverse: false },
    ].map((marker, index) => (
      <div
        key={index}
        className="nodrag nopan absolute"
        style={{
          transform: `translate(-50%, -50%) rotate(${marker.reverse ? 180 : 0}deg)`,
          left: marker.x,
          top: marker.y,
          pointerEvents: 'none',
        }}
      >
        <svg width="24" height="24" viewBox="0 0 24 24">
          {marker.type === 'one' ? (
            <g stroke={color} strokeWidth="2" fill="none">
              <path d="M 9 4 V 20 M 14 4 V 20" />
            </g>
          ) : (
            <g stroke={color} strokeWidth="2" fill="none" strokeLinecap="round">
              <path d="M 5 12 L 19 4 M 5 12 L 19 12 M 5 12 L 19 20" />
            </g>
          )}
        </svg>
      </div>
    ))}
  </>
</EdgeLabelRenderer>

      <EdgeLabelRenderer>
        <div
          className="nodrag nopan absolute rounded-md border border-slate-600/80 bg-slate-900 px-2 py-1 text-xs font-semibold text-slate-100 shadow-xl"
          style={{
            transform: `translate(-50%, -50%) translate(${labelX}px,${labelY}px)`,
            pointerEvents: 'all',
            zIndex: 10,
whiteSpace: 'nowrap',
          }}
        >
          {label}
        </div>
      </EdgeLabelRenderer>
    </>
  )
}


// Keep nodeTypes outside the component to avoid unnecessary recreation.
const nodeTypes = {
  table: TableNode,
}

const edgeTypes = {
  relationship: RelationshipEdge,
}


// Generate table nodes
function createTableNodes(tables, currentNodes) {
  return tables.map((table, index) => {
    const existingNode = currentNodes.find(
      (node) => node.id === table.id
    )

    return {
      id: table.id,
      type: 'table',

      position: existingNode?.position || {
        x: 80 + (index % 3) * 320,
        y: 80 + Math.floor(index / 3) * 260,
      },

      data: {
        name: table.name,
        color: table.color,
        icon: table.icon,
        columns: table.columns,
        isJunctionTable: table.isJunctionTable || false,
      },

      style: {
        width: 240,
      },
    }
  })
}



function getCardinalityMarkers(cardinality) {
  const markers = {
    'one-to-many': {
      source: 'one',
      target: 'many',
    },
    'many-to-one': {
      source: 'many',
      target: 'one',
    },
    'one-to-one': {
      source: 'one',
      target: 'one',
    },
    'many-to-many': {
      source: 'many',
      target: 'many',
    },
  }

  return markers[cardinality] || {
    source: 'one',
    target: 'many',
  }
}

/*
function getCrowFootMarker(markerType, color) {
  const markerPaths = {
    one: 'M 0 0 L 0 12',
    many: 'M 0 0 L 10 6 M 0 12 L 10 6 M 0 6 L 10 6',
  }

  return {
    type: MarkerType.Arrow,
    color,
    width: 16,
    height: 16,
    path: markerPaths[markerType],
    strokeWidth: 2,
  }
} */


// Generate relationship edges
function createRelationshipEdges(relationships, tables) {
  return relationships.map((relationship) => {
    const sourceTable = tables.find(
      (table) => table.id === relationship.sourceTable
    )

    const edgeColor = sourceTable?.color || '#3b82f6'

    const cardinality =
      cardinalityLabels[relationship.cardinality] ||
      relationship.cardinality ||
      ''

    return {
      id: relationship.id,

      source: relationship.sourceTable,
      target: relationship.targetTable,

      // Connect to exact columns.
      sourceHandle: `${relationship.sourceColumnId}-source`,
      targetHandle: `${relationship.targetColumnId}-target`,

      data: {
  markers: getCardinalityMarkers(relationship.cardinality),
},

      type: 'relationship',
animated: false,
zIndex: 1,

      label: cardinality,
      labelShowBg: true,

      style: {
        stroke: edgeColor,
        strokeWidth: 2.5,
      },

      markerEnd: {
        type: MarkerType.ArrowClosed,
        color: edgeColor,
        width: 18,
        height: 18,
      },

      labelStyle: {
        fill: '#f8fafc',
        fontSize: 12,
        fontWeight: 700,
      },

      labelBgStyle: {
        fill: '#0f172a',
        fillOpacity: 0.95,
      },

      labelBgPadding: [8, 5],
      labelBgBorderRadius: 5,
    }
  })
}


function ProcessingOverlay({ type, progress }) {
  const isExport = type === 'export'

  return (
    <div className="absolute inset-0 z-[100] flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-sm">
      <div className="w-full max-w-xs overflow-hidden rounded-2xl border border-slate-700/80 bg-[#111827]/95 p-6 text-center shadow-2xl shadow-blue-950/30">

        {/* Animated icon border */}
        <div className="relative mx-auto mb-5 flex h-16 w-16 items-center justify-center">

          <svg
            className="absolute inset-0 h-full w-full -rotate-90"
            viewBox="0 0 64 64"
          >
            <circle
              cx="32"
              cy="32"
              r="29"
              fill="none"
              stroke="#334155"
              strokeWidth="2"
            />

            <circle
              cx="32"
              cy="32"
              r="29"
              fill="none"
              stroke="#38bdf8"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeDasharray={`${(progress / 100) * 182.2} 182.2`}
              className="transition-all duration-75 ease-linear"
            />
          </svg>

          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-500/10 text-blue-400">
            {isExport ? (
              <Download size={22} />
            ) : (
              <Workflow size={22} />
            )}
          </div>
        </div>

        <h3 className="text-base font-semibold text-white">
          {isExport ? 'Exporting Diagram' : 'Arranging Diagram'}
        </h3>

        <p className="mt-2 text-xs leading-5 text-slate-400">
          {isExport
            ? 'Preparing your high-quality PNG image. Please wait...'
            : 'Organizing tables and relationships for a cleaner layout...'}
        </p>

        {/* Progress bar */}
        <div className="mt-5 h-2 overflow-hidden rounded-full bg-slate-800">
          <div
            className="h-full rounded-full bg-gradient-to-r from-blue-600 via-cyan-400 to-blue-400 transition-all duration-75 ease-linear"
            style={{ width: `${progress}%` }}
          />
        </div>

        {/* Percentage */}
        <div className="mt-3 flex items-center justify-between">
          <span className="text-[10px] font-medium tracking-widest text-blue-400">
            PROCESSING
          </span>

          <span className="text-sm font-bold tabular-nums text-cyan-400">
            {Math.round(progress)}%
          </span>
        </div>
      </div>
    </div>
  )
}


const MIN_PROCESSING_TIME = 4000

// How long the popup stays visible after reaching 100%.
const COMPLETION_HOLD_TIME = 1000

const waitForMinimumTime = (startTime) => {
  const elapsed = Date.now() - startTime
  const remaining = Math.max(0, MIN_PROCESSING_TIME - elapsed)

  return new Promise((resolve) => {
    setTimeout(resolve, remaining)
  })
}


const animateProgress = (setProgress, startTime) => {
  return new Promise((resolve) => {
    const update = () => {
      const elapsed = Date.now() - startTime
      const percentage = Math.min(
        100,
        (elapsed / MIN_PROCESSING_TIME) * 100
      )

      setProgress(percentage)

      if (percentage >= 100) {
        resolve()
      } else {
        requestAnimationFrame(update)
      }
    }

    update()
  })
}


function CanvasContent({ schema, error, onRelationshipCreate }) {
  const { fitView, getNodes } = useReactFlow()

  const canvasRef = useRef(null)

  const fullscreenRef = useRef(null)
const [isFullscreen, setIsFullscreen] = useState(false)

  const [showMiniMap, setShowMiniMap] = useState(() => {
  const saved = localStorage.getItem('erd-show-minimap')
  return saved === null ? true : saved === 'true'
})

  useEffect(() => {
  localStorage.setItem(
    'erd-show-minimap',
    String(showMiniMap)
  )
}, [showMiniMap])

  useEffect(() => {
  const handleFullscreenChange = () => {
    setIsFullscreen(
      document.fullscreenElement === fullscreenRef.current
    )
  }

  document.addEventListener('fullscreenchange', handleFullscreenChange)

  return () => {
    document.removeEventListener('fullscreenchange', handleFullscreenChange)
  }
}, [])

const toggleFullscreen = async () => {
  try {
    const element = fullscreenRef.current

    if (!element) return

    if (document.fullscreenElement === element) {
      await document.exitFullscreen()
    } else if (document.fullscreenElement) {
      await document.exitFullscreen()
    } else {
      await element.requestFullscreen()
    }
  } catch (error) {
    console.error('Fullscreen toggle failed:', error)
  }
}

const exportPNG = async () => {
  if (isExporting) return

  let animationFrame = null
  let resolveProgress = null

  setExportProgress(0)
  setIsExporting(true)

  try {
    // Allow the popup to render before starting heavy work.
    await new Promise((resolve) => {
      requestAnimationFrame(() => {
        requestAnimationFrame(resolve)
      })
    })

    // Progress animation: 0% to 95%.
    // Limit elapsed time credited per frame to prevent sudden jumps.
    const progressAnimation = new Promise((resolve) => {
      resolveProgress = resolve

      let previousTime = null
      let animationElapsed = 0

      const updateProgress = (timestamp) => {
        if (previousTime !== null) {
          const frameDelta = Math.min(
            timestamp - previousTime,
            50
          )

          animationElapsed += Math.max(0, frameDelta)
        }

        previousTime = timestamp

        const progress = Math.min(
          95,
          (animationElapsed / MIN_PROCESSING_TIME) * 95
        )

        setExportProgress(progress)

        if (progress >= 95) {
          resolve()
        } else {
          animationFrame = requestAnimationFrame(updateProgress)
        }
      }

      animationFrame = requestAnimationFrame(updateProgress)
    })

    // Actual PNG generation runs alongside the animation.
    const exportTask = async () => {
      const nodes = getNodes()

      if (!nodes.length) {
        throw new Error('No diagram available to export.')
      }

      const flowElement = canvasRef.current?.querySelector(
        '.react-flow__viewport'
      )

      if (!flowElement) {
        throw new Error('ERD viewport not found.')
      }

      const bounds = getNodesBounds(nodes)
      const padding = 100

      const width = Math.ceil(bounds.width + padding * 2)
      const height = Math.ceil(bounds.height + padding * 2)

      const canvas = await toCanvas(flowElement, {
        width,
        height,
        pixelRatio: 2,
        backgroundColor: '#0b1120',
        cacheBust: true,
        style: {
          width: `${width}px`,
          height: `${height}px`,
          transform: `translate(${padding - bounds.x}px, ${padding - bounds.y}px) scale(1)`,
          transformOrigin: 'top left',
        },
      })

      if (!canvas.width || !canvas.height) {
        throw new Error('Failed to generate PNG.')
      }

      return canvas.toDataURL('image/png')
    }

    // Wait for BOTH the animation and PNG generation.
    const [, dataUrl] = await Promise.all([
  progressAnimation,
  exportTask(),
])

    // Export is ready: complete progress.
    setExportProgress(100)

    // Keep the popup visible at 100%.
    await new Promise((resolve) => {
      setTimeout(resolve, COMPLETION_HOLD_TIME)
    })

    // Start download.
    const link = document.createElement('a')
    link.download = 'erd-diagram.png'
    link.href = dataUrl
    link.click()

  } catch (error) {
    console.error('PNG export failed:', error)
    alert(`PNG export failed: ${error.message}`)

  } finally {
    if (animationFrame !== null) {
      cancelAnimationFrame(animationFrame)
    }

    // Stop any unfinished animation after an error.
    resolveProgress?.()

    setIsExporting(false)
  }
}


  
  const [nodes, setNodes, onNodesChange] = useNodesState([])
  const [edges, setEdges, onEdgesChange] = useEdgesState([])
  
  const [isAutoLayouting, setIsAutoLayouting] = useState(false)
const [isExporting, setIsExporting] = useState(false)

const [autoLayoutProgress, setAutoLayoutProgress] = useState(0)
const [exportProgress, setExportProgress] = useState(0)
  
  const [pendingConnection, setPendingConnection] = useState(null)

const [selectedCardinality, setSelectedCardinality] = useState(
  'one-to-many'
)

const handleConnect = useCallback((connection) => {
  if (
    !connection.source ||
    !connection.target ||
    !connection.sourceHandle ||
    !connection.targetHandle
  ) {
    return
  }

  setPendingConnection(connection)
  setSelectedCardinality('one-to-many')
}, [])

const confirmRelationship = () => {
  if (!pendingConnection || !onRelationshipCreate) return

  onRelationshipCreate(
    pendingConnection,
    selectedCardinality
  )

  setPendingConnection(null)
}

const cancelRelationship = () => {
  setPendingConnection(null)
}

  // Update diagram when a valid schema arrives.
  {/* 
useEffect(() => {
  if (!schema?.success) return

  const junctionTables = generateJunctionTables(
    schema.relationships,
    schema.tables
  )

  const allTables = [
    ...schema.tables,
    ...junctionTables,
  ]

  const allRelationships = [
    ...schema.relationships.filter(
      (relationship) => relationship.operator !== '<>'
    ),
    ...junctionTables.flatMap(
      (table) => table.relationships
    ),
  ]

  setNodes((currentNodes) =>
    createTableNodes(allTables, currentNodes)
  )

  setEdges(
    createRelationshipEdges(
      allRelationships,
      allTables
    )
  )
}, [schema, setNodes, setEdges])

  */}

  useEffect(() => {
  if (!schema?.success) return

  const junctionTables = generateJunctionTables(
    schema.relationships,
    schema.tables
  )

  const allTables = [
    ...schema.tables,
    ...junctionTables,
  ]

  const allRelationships = [
    ...schema.relationships.filter(
      (relationship) => relationship.operator !== '<>'
    ),
    ...junctionTables.flatMap(
      (table) => table.relationships
    ),
  ]

  const layoutGraph = new dagre.graphlib.Graph()

  layoutGraph.setDefaultEdgeLabel(() => ({}))

  layoutGraph.setGraph({
    rankdir: 'LR',
    nodesep: 80,
    ranksep: 120,
    marginx: 50,
    marginy: 50,
  })

  allTables.forEach((table) => {
    layoutGraph.setNode(table.id, {
      width: 240,
      height: Math.max(
        100,
        55 + (table.columns?.length || 0) * 37
      ),
    })
  })

  allRelationships.forEach((relationship) => {
    layoutGraph.setEdge(
      relationship.sourceTable,
      relationship.targetTable
    )
  })

  dagre.layout(layoutGraph)

  const layoutedNodes = allTables.map((table) => {
    const position = layoutGraph.node(table.id)

    return {
      id: table.id,
      type: 'table',
      position: {
        x: position.x - 120,
        y: position.y - position.height / 2,
      },
      data: {
        name: table.name,
        color: table.color,
        icon: table.icon,
        columns: table.columns,
        isJunctionTable: table.isJunctionTable || false,
      },
      style: {
        width: 240,
      },
    }
  })

  setNodes(layoutedNodes)

  setEdges(
    createRelationshipEdges(allRelationships, allTables)
  )
}, [schema, setNodes, setEdges])

  // autoLayout
  // Auto Layout
const autoLayout = useCallback(async () => {
  if (isAutoLayouting || nodes.length === 0) return

  const startTime = Date.now()

setAutoLayoutProgress(0)
setIsAutoLayouting(true)

const progressAnimation = animateProgress(
  setAutoLayoutProgress,
  startTime
)

  try {
    // Allow the processing popup to render
    await new Promise((resolve) => setTimeout(resolve, 100))

    const graph = new dagre.graphlib.Graph()

    graph.setDefaultEdgeLabel(() => ({}))

    graph.setGraph({
      rankdir: 'LR',
      nodesep: 80,
      ranksep: 120,
      marginx: 50,
      marginy: 50,
    })

    nodes.forEach((node) => {
      const height = Math.max(
        100,
        55 + (node.data.columns?.length || 0) * 37
      )

      graph.setNode(node.id, {
        width: 240,
        height,
      })
    })

    edges.forEach((edge) => {
      graph.setEdge(edge.source, edge.target)
    })

    dagre.layout(graph)

    const layoutedNodes = nodes.map((node) => {
      const position = graph.node(node.id)

      return {
        ...node,
        position: {
          x: position.x - 120,
          y: position.y - position.height / 2,
        },
      }
    })

    setNodes(layoutedNodes)

    fitView({ padding: 0.2, duration: 500 })

  } catch (error) {
    console.error('Auto layout failed:', error)
    alert('Unable to arrange the diagram.')

  }finally {
  await Promise.all([
    waitForMinimumTime(startTime),
    progressAnimation,
  ])

  setAutoLayoutProgress(100)

  await new Promise((resolve) =>
    setTimeout(resolve, COMPLETION_HOLD_TIME)
  )

  setIsAutoLayouting(false)
}
}, [nodes, edges, setNodes, fitView, isAutoLayouting])
  
  
  return (
    <div
  ref={fullscreenRef}
  className="flex h-full min-h-0 flex-col bg-[#0b1120]"
>
      {/* Toolbar */}
      <div className="flex h-11 shrink-0 items-center justify-between border-b border-slate-800 px-3">
        {/*  <span className="hidden text-sm font-medium text-slate-300">
         <Code2 size={16} className="text-blue-400" /> ERD Canvas
        </span>*/}

        <div className="flex items-center gap-2 text-sm font-medium text-slate-300">
         <Workflow size={16} className="text-blue-400" /> ERD Canvas
        </div>

        <div className="flex items-center gap-1">
          <button
  onClick={autoLayout}
  title="Auto Layout"
  aria-label="Auto Layout"
  className="flex items-center gap-1 rounded-md px-2 py-1.5 text-xs text-slate-400 hover:bg-slate-800 hover:text-white"
>
  <WandSparkles size={16} />
  <span className="hidden sm:inline">Auto Layout</span>
</button>

         {!isFullscreen && (
  <button
    onClick={exportPNG}
    title="Export PNG"
    aria-label="Export PNG"
    className="flex items-center gap-1 rounded-md px-2 py-1.5 text-xs text-slate-400 hover:bg-slate-800 hover:text-white"
  >
    <Download size={16} />
    <span className="hidden sm:inline">Export PNG</span>
  </button>
)}

<button
  onClick={() => fitView({ padding: 0.2 })}
  title="Fit View"
  aria-label="Fit View"
  className="rounded-md p-2 text-slate-400 hover:bg-slate-800 hover:text-white"
>
  <Maximize size={16} />
</button>

          <button
  onClick={() => setShowMiniMap((prev) => !prev)}
  title={showMiniMap ? 'Hide Canvas Preview' : 'Show Canvas Preview'}
  aria-label={showMiniMap ? 'Hide Canvas Preview' : 'Show Canvas Preview'}
  className={`rounded-md p-2 ${
    showMiniMap
      ? 'text-blue-400 hover:bg-slate-800'
      : 'text-slate-400 hover:bg-slate-800 hover:text-white'
  }`}
>
  <MapIcon size={16} />
</button>

          <button
  onClick={toggleFullscreen}
  title={isFullscreen ? 'Exit Full Screen' : 'Full Screen'}
  aria-label={isFullscreen ? 'Exit Full Screen' : 'Full Screen'}
  className="rounded-md p-2 text-slate-400 hover:bg-slate-800 hover:text-white"
>
  {isFullscreen ? (
    <Minimize2 size={16} />
  ) : (
    <Maximize2 size={16} />
  )}
</button>
        </div>
      </div>

      {/* Parser error */}
      {error && (
        <div className="shrink-0 border-b border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-400">
          <strong>Line {error.line || '?'}:</strong>{' '}
          {error.message}

          <p className="mt-1 text-red-300/70">
            Showing the last valid diagram.
          </p>
        </div>
      )}

      {/* Diagram */}
      <div
  ref={canvasRef}
  className="relative min-h-0 flex-1"
>
        <ReactFlow
          nodes={nodes}
          edges={edges}
          elevateEdgesOnSelect={true}
          edgesFocusable={true}
edgesReconnectable={false}
          nodeTypes={nodeTypes}
          edgeTypes={edgeTypes}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          onConnect={handleConnect}
          fitView
          fitViewOptions={{ padding: 0.2 }}
          minZoom={0.2}
maxZoom={3}
zoomOnPinch={true}
          nodesDraggable
          nodesConnectable
          elementsSelectable
          proOptions={{ hideAttribution: true }}
        >
          <Background color="#334155" gap={22} size={1} />

          <Controls
            className="!overflow-hidden !rounded-lg !border-slate-700 !bg-slate-800"
          />

          {showMiniMap && (
  <MiniMap
    position="bottom-right"
    nodeColor={(node) => node.data?.color || '#3b82f6'}
    nodeStrokeColor={(node) => node.data?.color || '#3b82f6'}
    nodeStrokeWidth={2}
    nodeBorderRadius={5}
    maskColor="rgba(2, 6, 23, 0.65)"
    bgColor="#0f172a"
    pannable
    zoomable
    className="!h-28 !w-40 !overflow-hidden !rounded-xl !border !border-slate-700/80 !shadow-xl"
  />
)}
          
        </ReactFlow>
{pendingConnection && (
  <div className="absolute inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
    <div className="w-full max-w-sm rounded-xl border border-slate-700 bg-[#111827] p-5 shadow-2xl">
      <h3 className="mb-2 text-base font-semibold text-white">
        Create Relationship
      </h3>

      <p className="mb-4 text-xs text-slate-400">
        Select the relationship cardinality.
      </p>

      <label className="mb-2 block text-sm text-slate-300">
        Relationship type
      </label>

      <select
        value={selectedCardinality}
        onChange={(event) =>
          setSelectedCardinality(event.target.value)
        }
        className="mb-5 w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2.5 text-sm text-white outline-none focus:border-blue-500"
      >
        <option value="one-to-many">One to Many (1 : N)</option>
        <option value="many-to-one">Many to One (N : 1)</option>
        <option value="one-to-one">One to One (1 : 1)</option>
        <option value="many-to-many">Many to Many (N : M)</option>
      </select>

      <div className="flex justify-end gap-2">
        <button
          onClick={cancelRelationship}
          className="rounded-lg px-4 py-2 text-sm text-slate-400 hover:bg-slate-800"
        >
          Cancel
        </button>

        <button
          onClick={confirmRelationship}
          className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-500"
        >
          Create
        </button>
      </div>
    </div>
  </div>
)}
  {isAutoLayouting && (
  <ProcessingOverlay
    type="layout"
    progress={autoLayoutProgress}
  />
)}

{isExporting && (
  <ProcessingOverlay
    type="export"
    progress={exportProgress}
  />
)}
      </div>
    </div>
  )
}

export default function ErdCanvas({
  schema,
  error,
  onRelationshipCreate,
}) {
  return (
    <ReactFlowProvider>
      <CanvasContent
        schema={schema}
        error={error}
        onRelationshipCreate={onRelationshipCreate}
      />
    </ReactFlowProvider>
  )
}