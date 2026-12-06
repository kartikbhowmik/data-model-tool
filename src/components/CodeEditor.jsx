
import { Code2, Play, RotateCcw } from 'lucide-react'

const initialCode = `Table users [icon: user, color: #3b82f6] {
  id uuid [pk]
  name varchar
  email varchar [unique]
  created_at timestamp
}

Table products [icon: box, color: #8b5cf6] {
  id uuid [pk]
  name varchar
  price decimal
}

Table orders [icon: shopping-cart, color: #10b981] {
  id uuid [pk]
  user_id uuid [ref: > users.id]
  total decimal
  created_at timestamp
}`

export default function CodeEditor() {
  return (
    <div className="flex h-full flex-col bg-[#0b1120]">
      <div className="flex h-11 shrink-0 items-center justify-between border-b border-slate-800 px-4">
        <div className="flex items-center gap-2 text-sm font-medium text-slate-300">
          <Code2 size={16} className="text-blue-400" />
          Schema Code
        </div>

        <div className="flex gap-2">
          <button
            title="Reset code"
            className="rounded p-1.5 text-slate-500 hover:bg-slate-800 hover:text-white"
          >
            <RotateCcw size={15} />
          </button>
          <button className="flex items-center gap-1 rounded-md bg-emerald-600/15 px-2 py-1 text-xs text-emerald-400 hover:bg-emerald-600/25">
            <Play size={13} />
            Run
          </button>
        </div>
      </div>

      <textarea
        defaultValue={initialCode}
        spellCheck={false}
        className="min-h-0 flex-1 resize-none bg-transparent p-4 font-mono text-[13px] leading-6 text-slate-300 outline-none selection:bg-blue-500/30"
      />

      <div className="flex h-8 shrink-0 items-center justify-between border-t border-slate-800 px-4 text-[11px] text-slate-500">
        <span>DSL · Plain Text</span>
        <span>UTF-8</span>
      </div>
    </div>
  )
}
