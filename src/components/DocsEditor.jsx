
import { FileText } from 'lucide-react'

export default function DocsEditor() {
  return (
    <div className="flex h-full flex-col bg-[#0b1120]">
      <div className="flex h-11 shrink-0 items-center gap-2 border-b border-slate-800 px-4 text-sm font-medium text-slate-300">
        <FileText size={16} className="text-purple-400" />
        Documentation
      </div>

      <textarea
        placeholder="# E-Commerce Database

Describe your database architecture here..."
        className="min-h-0 flex-1 resize-none bg-transparent p-4 font-mono text-sm leading-7 text-slate-300 outline-none placeholder:text-slate-600"
      />

      <div className="border-t border-slate-800 px-4 py-2 text-xs text-slate-500">
        Markdown documentation
      </div>
    </div>
  )
}
