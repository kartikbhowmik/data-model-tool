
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
    <nav className="flex h-16 shrink-0 items-center justify-around border-t border-slate-800 bg-[#111827] lg:hidden">
      {tabs.map(({ id, label, icon: Icon }) => (
        <button
          key={id}
          onClick={() => onChange(id)}
          className={`flex min-w-0 flex-1 flex-col items-center gap-1 py-2 text-xs ${
            activeTab === id
              ? 'text-blue-400'
              : 'text-slate-500'
          }`}
        >
          <Icon size={20} />
          {label}
        </button>
      ))}
    </nav>
  )
}
