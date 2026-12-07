
import {
  ReactFlow,
  ReactFlowProvider,
  Background,
  Controls,
  MiniMap,
  MarkerType,
  useReactFlow,
  useNodesState,
  useEdgesState,
} from '@xyflow/react'

import '@xyflow/react/dist/style.css'

import { useCallback, useEffect } from 'react'
import { Maximize, WandSparkles } from 'lucide-react'

// Convert parser cardinality into a readable edge label.
const cardinalityLabels = {
  'one-to-many': '1 : N',
  'many-to-one': 'N : 1',
  'one-to-one': '1 : 1',
  'many-to-many': 'N : M',
}

// Generate React Flow nodes from parsed tables.
function createTableNodes(tables, currentNodes) {
  return tables.map((table, index) => {
    const existingNode = currentNodes.find(
      (node) => node.id === table.id
    )

    const tableColor = table.color || '#64748b'

    return {
      id: table.id,

      // Preserve existing positions when the schema changes.
      position: existingNode?.position || {
        x: 80 + (index % 3) * 320,
        y: 80 + Math.floor(index / 3) * 260,
      },

      data: {
        label: (
          <div
            className="w-60 overflow-hidden rounded-lg bg-[#111827] text-left shadow-xl"
            style={{ border: `1px solid ${tableColor}` }}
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
              <span className="mr-2">◈</span>
              {table.name}
            </div>

            {/* Table columns */}
            <div className="space-y-0.5 p-2">
              {table.columns.map((column) => (
                <div
                  key={column.id}
                  className="flex items-center justify-between gap-2 rounded px-2 py-1.5 text-xs hover:bg-slate-800"
                >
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

                  <span className="shrink-0 text-slate-500">
                    {column.type}
                  </span>
                </div>
              ))}

              {table.columns.length === 0 && (
                <p className="px-2 py-2 text-xs text-slate-500">
                  No columns
                </p>
              )}
            </div>
          </div>
        ),
      },

      style: {
        background: 'transparent',
        border: 'none',
        padding: 0,
        width: 240,
      },
    }
  })
}

// Generate React Flow edges from parsed relationships.
function createRelationshipEdges(relationships, tables) {
  return relationships.map((relationship) => {
    const sourceTable = tables.find(
      (table) => table.id === relationship.sourceTable
    )

    const edgeColor = sourceTable?.color || '#3b82f6'

    return {
      id: relationship.id,
      source: relationship.sourceTable,
      target: relationship.targetTable,

      animated: true,

      label:
        cardinalityLabels[relationship.cardinality] ||
        relationship.cardinality ||
        '',

      style: {
        stroke: edgeColor,
        strokeWidth: 2,
      },

      markerEnd: {
        type: MarkerType.ArrowClosed,
        color: edgeColor,
      },

      labelStyle: {
        fill: '#cbd5e1',
        fontSize: 11,
      },

      labelBgStyle: {
        fill: '#111827',
        fillOpacity: 0.9,
      },
    }
  })
}

function CanvasContent({ schema, error }) {
  const {
    fitView,
    setViewport,
  } = useReactFlow()

  const [nodes, setNodes, onNodesChange] = useNodesState([])
  const [edges, setEdges, onEdgesChange] = useEdgesState([])

  // Update the diagram whenever a valid schema arrives.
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

  // Automatically arrange table nodes.
  const autoLayout = useCallback(() => {
    setNodes((currentNodes) =>
      currentNodes.map((node, index) => ({
        ...node,
        position: {
          x: 80 + (index % 3) * 320,
          y: 80 + Math.floor(index / 3) * 280,
        },
      }))
    )

    setTimeout(() => fitView({ padding: 0.2 }), 50)
  }, [setNodes, fitView])

  return (
    <div className="flex h-full min-h-0 flex-col bg-[#0b1120]">

      {/* Canvas toolbar */}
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

      {/* React Flow */}
      <div className="min-h-0 flex-1">
        <ReactFlow
          nodes={nodes}
          edges={edges}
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
      <CanvasContent
        schema={schema}
        error={error}
      />
    </ReactFlowProvider>
  )
}
