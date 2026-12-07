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
  useReactFlow,
  useNodesState,
  useEdgesState,
} from '@xyflow/react'

import '@xyflow/react/dist/style.css'

import { useCallback, useEffect } from 'react'
import { Maximize, WandSparkles } from 'lucide-react'

import { Icon } from '@iconify/react'

// Relationship labels
const cardinalityLabels = {
  'one-to-many': '1 : N',
  'many-to-one': 'N : 1',
  'one-to-one': '1 : 1',
  'many-to-many': 'N : M',
}

// Custom table node
function TableNode({ data }) {
  const tableColor = data.color || '#64748b'

  return (
    <div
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
      </div>

      {/* Columns */}
      <div className="py-1">
        {data.columns.map((column) => (
          <div
            key={column.id}
            className="relative flex items-center justify-between gap-2 px-3 py-2 text-xs hover:bg-slate-800"
          >
            {/* Left handle: relationship target */}
            <Handle
              type="target"
              position={Position.Left}
              id={`${column.id}-target`}
              style={{
                background: tableColor,
                width: 9,
                height: 9,
                left: -5,
                top: '50%',
                border: '2px solid #0b1120',
              }}
            />

            {/* Column name and key indicators */}
            <div className="flex min-w-0 items-center gap-1.5">
              {column.pk && (
                <span title="Primary Key" className="text-amber-400">
                  🔑
                </span>
              )}

              {column.unique && !column.pk && (
                <span title="Unique" className="text-purple-400">
                  ◆
                </span>
              )}

              {column.ref && (
                <span title="Foreign Key" className="text-blue-400">
                  🔗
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

            {/* Right handle: relationship source */}
            <Handle
              type="source"
              position={Position.Right}
              id={`${column.id}-source`}
              style={{
                background: tableColor,
                width: 9,
                height: 9,
                right: -5,
                top: '50%',
                border: '2px solid #0b1120',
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

// Keep nodeTypes outside the component to avoid unnecessary recreation.
const nodeTypes = {
  table: TableNode,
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
      },

      style: {
        width: 240,
      },
    }
  })
}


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

      type: 'smoothstep',
      animated: false,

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

function CanvasContent({ schema, error }) {
  const { fitView } = useReactFlow()

  const [nodes, setNodes, onNodesChange] = useNodesState([])
  const [edges, setEdges, onEdgesChange] = useEdgesState([])

  // Update diagram when a valid schema arrives.
  useEffect(() => {
    if (!schema?.success) return

    setNodes((currentNodes) =>
      createTableNodes(schema.tables, currentNodes)
    )

    setEdges(
      createRelationshipEdges(
        schema.relationships,
        schema.tables
      )
    )
  }, [schema, setNodes, setEdges])

  // autoLayout
  const autoLayout = useCallback(() => {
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

  setTimeout(() => {
    fitView({ padding: 0.2, duration: 500 })
  }, 50)
}, [nodes, edges, setNodes, fitView])

  return (
    <div className="flex h-full min-h-0 flex-col bg-[#0b1120]">

      {/* Toolbar */}
      <div className="flex h-11 shrink-0 items-center justify-between border-b border-slate-800 px-3">
        <span className="text-sm font-medium text-slate-300">
          ERD Canvas
        </span>

        <div className="flex items-center gap-1">
          <button
            onClick={autoLayout}
            className="flex items-center gap-1 rounded-md px-2 py-1.5 text-xs text-slate-400 hover:bg-slate-800 hover:text-white"
          >
            <WandSparkles size={14} />
            Auto Layout
          </button>

          <button
            onClick={() => fitView({ padding: 0.2 })}
            className="rounded-md p-2 text-slate-400 hover:bg-slate-800 hover:text-white"
            title="Fit View"
          >
            <Maximize size={15} />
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
      <div className="min-h-0 flex-1">
        <ReactFlow
          nodes={nodes}
          edges={edges}
          nodeTypes={nodeTypes}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          fitView
          fitViewOptions={{ padding: 0.2 }}
          nodesDraggable
          nodesConnectable
          elementsSelectable
          proOptions={{ hideAttribution: true }}
        >
          <Background color="#334155" gap={22} size={1} />

          <Controls
            className="!overflow-hidden !rounded-lg !border-slate-700 !bg-slate-800"
          />

          <MiniMap
            nodeColor="#3b82f6"
            maskColor="rgba(2, 6, 23, 0.7)"
            className="!border-slate-700 !bg-slate-900"
          />
        </ReactFlow>
      </div>
    </div>
  )
}

export default function ErdCanvas({ schema, error }) {
  return (
    <ReactFlowProvider>
      <CanvasContent schema={schema} error={error} />
    </ReactFlowProvider>
  )
}
