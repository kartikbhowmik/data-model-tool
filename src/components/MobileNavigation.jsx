
import {
  Code2,
  Workflow,
  FileText,
  FolderOpen,
} from 'lucide-react'

const tabs = [
  { id: 'code', label: 'Code', icon: Code2 },
  { id: 'canvas', label: 'Canvas', icon: Workflow },
  { id: 'docs', label: 'Docs', icon: FileText },
  { id: 'projects', label: 'Projects', icon: FolderOpen },
]

export default function MobileNavigation({ activeTab, onChange }) {
  return (
    <nav className="flex h-16 min-h-16 shrink-0 items-center justify-around border-t border-slate-800 bg-[#111827] lg:hidden">
      {tabs.map(({ id, label, icon: Icon }) => (
        <button
  key={id}
  onClick={() => onChange(id)}
  aria-label={`Open ${label}`}
  aria-current={activeTab === id ? 'page' : undefined}
  className={`relative flex min-w-0 flex-1 flex-col items-center justify-center gap-1 py-3 text-xs transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-inset ${
    activeTab === id
      ? 'font-medium text-blue-400'
      : 'text-slate-500 hover:text-slate-300'
  }`}
>
  {activeTab === id && (
    <span className="absolute top-0 h-0.5 w-8 rounded-full bg-blue-500" />
  )}

  <Icon size={20} />
  {label}
</button>
      ))}
    </nav>
  )
}
