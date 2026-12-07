import { useRef, useState } from 'react'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import { FileText, Pencil, Eye, Columns2 } from 'lucide-react'

export default function DocsEditor({ value = '', onChange }) {
  const [view, setView] = useState('write')

  const textareaRef = useRef(null)
const lineNumbersRef = useRef(null)

const lineCount = value.split('\n').length

  const tabs = [
    { id: 'write', label: 'Write', icon: Pencil },
    { id: 'preview', label: 'Preview', icon: Eye },
    { id: 'split', label: 'Split', icon: Columns2 },
  ]

  return (
    <div className="flex h-full flex-col bg-[#0b1120]">
      {/* Header */}
      <div className="flex h-11 shrink-0 items-center justify-between border-b border-slate-800 px-4">
        <div className="flex items-center gap-2 text-sm font-medium text-slate-300">
          <FileText size={16} className="text-purple-400" />
          Documentation
        </div>

        <div className="flex items-center gap-1">
          {tabs.map((tab) => {
            const Icon = tab.icon

            return (
              <button
                key={tab.id}
                onClick={() => setView(tab.id)}
                title={tab.label}
                className={`flex items-center gap-1 rounded-md px-2 py-1.5 text-xs ${
                  view === tab.id
                    ? 'bg-slate-700 text-white'
                    : 'text-slate-500 hover:bg-slate-800 hover:text-slate-300'
                }`}
              >
                <Icon size={14} />
                <span className="hidden sm:inline">
                  {tab.label}
                </span>
              </button>
            )
          })}
        </div>
      </div>

      {/* Editor and Preview */}
      <div className="flex min-h-0 flex-1 flex-col overflow-hidden sm:flex-row">
        {/* Markdown Editor */}
        {(view === 'write' || view === 'split') && (
          <div className={`min-h-0 min-w-0 flex-1 ${
            view === 'split' ? 'border-b border-slate-800 sm:border-b-0 sm:border-r' : ''
          }`}>

            <div className="flex h-full min-w-0 overflow-hidden">

  {/* Line Numbers */}
  <div
    ref={lineNumbersRef}
    className="w-12 shrink-0 overflow-hidden border-r border-slate-800 bg-[#0f172a] px-3 pt-4 text-right font-mono text-sm leading-7 text-slate-600 select-none"
  >
    {Array.from({ length: lineCount }, (_, index) => (
      <div key={index}>
        {index + 1}
      </div>
    ))}
  </div>

  {/* Markdown Textarea */}
  <textarea
    ref={textareaRef}
    value={value}
    onChange={(event) => onChange?.(event.target.value)}
    onScroll={(event) => {
      if (lineNumbersRef.current) {
        lineNumbersRef.current.scrollTop =
          event.currentTarget.scrollTop
      }
    }}
    spellCheck={false}
    placeholder={`# E-Commerce Database

Describe your database architecture here...

## Tables
- users
- products
- orders`}
    className="min-h-0 min-w-0 flex-1 resize-none overflow-auto bg-transparent p-4 font-mono text-sm leading-7 text-slate-300 outline-none placeholder:text-slate-600 whitespace-pre"
  />

</div>
          </div>
        )}

        {/* Markdown Preview */}
        {(view === 'preview' || view === 'split') && (
          <div className="min-h-0 min-w-0 flex-1 overflow-y-auto p-4">
            <article className="prose prose-invert prose-sm max-w-none
              prose-headings:text-slate-100
              prose-p:text-slate-300
              prose-strong:text-white
              prose-a:text-blue-400
              prose-code:text-purple-300
              prose-pre:bg-slate-900
              prose-th:text-slate-200
              prose-td:text-slate-300
              prose-table:border-collapse
              prose-th:border prose-th:border-slate-700
              prose-td:border prose-td:border-slate-700
              prose-th:px-3 prose-th:py-2
              prose-td:px-3 prose-td:py-2
            ">
              {value ? (
                <ReactMarkdown remarkPlugins={[remarkGfm]}>
                  {value}
                </ReactMarkdown>
              ) : (
                <p className="text-slate-500">
                  Nothing to preview yet. Start writing Markdown.
                </p>
              )}
            </article>
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="flex h-9 shrink-0 items-center justify-between border-t border-slate-800 px-4 text-xs text-slate-500">
        <span>Markdown documentation</span>
        <span>{value.length} characters</span>
      </div>
    </div>
  )
}
