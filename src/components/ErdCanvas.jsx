
import {
  ReactFlow,
  ReactFlowProvider,
  Background,
  Controls,
  MiniMap,
  MarkerType,
  useReactFlow,
} from '@xyflow/react'

import '@xyflow/react/dist/style.css'

import { useCallback } from 'react'
import { Maximize, WandSparkles } from 'lucide-react'

const initialNodes = [
  {
    id: 'users',
    position: { x: 80, y: 100 },
    data: {
      label: (
        <div className="w-52 overflow-hidden rounded-lg border border-blue-500/40 bg-[#111827] text-left shadow-xl">
          <div className="border-b border-blue-500/40 bg-blue-500/15 px-3 py-2 font-semibold text-blue-400">
            👤 users
          </div>
          <div className="space-y-2 p-3 text-xs text-slate-300">
            <p>🔑 id <span className="text-slate-500">uuid</span></p>
            <p>email <span className="text-slate-500">varchar</span></p>
            <p>name <span className="text-slate-500">varchar</span></p>
            <p>created_at <span className="text-slate-500">timestamp</span></p>
          </div>
        </div>
      ),
    },
    style: { background: 'transparent', border: 'none', padding: 0, width: 208 },
  },
  {
    id: 'products',
    position: { x: 430, y: 100 },
    data: {
      label: (
        <div className="w-52 overflow-hidden rounded-lg border border-purple-500/40 bg-[#111827] text-left shadow-xl">
          <div className="border-b border-purple-500/40 bg-purple-500/15 px-3 py-2 font-semibold text-purple-400">
            📦 products
          </div>
          <div className="space-y-2 p-3 text-xs text-slate-300">
            <p>🔑 id <span className="text-slate-500">uuid</span></p>
            <p>name <span className="text-slate-500">varchar</span></p>
            <p>price <span className="text-slate-500">decimal</span></p>
          </div>
        </div>
      ),
    },
    style: { background: 'transparent', border: 'none', padding: 0, width: 208 },
  },
  {
    id: 'orders',
    position: { x: 80, y: 370 },
    data: {
      label: (
        <div className="w-52 overflow-hidden rounded-lg border border-emerald-500/40 bg-[#111827] text-left shadow-xl">
          <div className="border-b border-emerald-500/40 bg-emerald-500/15 px-3 py-2 font-semibold text-emerald-400">
            🛒 orders
          </div>
          <div className="space-y-2 p-3 text-xs text-slate-300">
            <p>🔑 id <span className="text-slate-500">uuid</span></p>
            <p>🔗 user_id <span className="text-slate-500">uuid</span></p>
            <p>total <span className="text-slate-500">decimal</span></p>
          </div>
        </div>
      ),
    },
    style: { background: 'transparent', border: 'none', padding: 0, width: 208 },
  },
]

const initialEdges = [
  {
    id: 'users-orders',
    source: 'users',
    target: 'orders',
    animated: true,
    label: '1 : N',
    style: { stroke: '#3b82f6', strokeWidth: 2 },
    markerEnd: { type: MarkerType.ArrowClosed, color: '#3b82f6' },
    labelStyle: { fill: '#94a3b8', fontSize: 11 },
  },
]

function CanvasContent() {
  const { fitView, setNodes } = useReactFlow()

  const autoLayout = useCallback(() => {
    setNodes((nodes) =>
      nodes.map((node, index) => ({
        ...node,
        position: {
          x: 80 + (index % 2) * 350,
          y: 80 + Math.floor(index / 2) * 280,
        },
      }))
    )
    setTimeout(() => fitView({ padding: 0.2 }), 50)
  }, [setNodes, fitView])

  return (
    <div className="flex h-full min-h-0 flex-col bg-[#0b1120]">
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

      <div className="min-h-0 flex-1">
        <ReactFlow
          defaultNodes={initialNodes}
          defaultEdges={initialEdges}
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

export default function ErdCanvas() {
  return (
    <ReactFlowProvider>
      <CanvasContent />
    </ReactFlowProvider>
  )
}
