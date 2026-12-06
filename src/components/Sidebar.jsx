
import {
  Database,
  FolderOpen,
  Plus,
  Search,
  Settings,
  ChevronDown,
  FileJson,
  Upload,
  Download,
  PanelLeftClose,
} from 'lucide-react'

const projects = [
  { id: 1, name: 'E-Commerce Schema', active: true },
  { id: 2, name: 'SaaS Multi-Tenant DB', active: false },
]

export default function Sidebar({ onClose }) {
  return (
    <aside className="flex h-full w-full flex-col border-r border-slate-800 bg-[#111827] text-slate-300">
      <div className="flex h-14 items-center justify-between border-b border-slate-800 px-4">
        <div className="flex items-center gap-2">
          <div className="rounded-lg bg-blue-600 p-2">
            <Database size={18} className="text-white" />
          </div>
          <span className="font-bold text-white">
            Data Modeler
          </span>
        </div>
        {onClose && (
          <button onClick={onClose} className="rounded p-2 hover:bg-slate-800">
            <PanelLeftClose size={18} />
          </button>
        )}
      </div>

      <div className="p-3">
        <button className="flex w-full items-center justify-center gap-2 rounded-lg bg-blue-600 px-3 py-2.5 text-sm font-medium text-white hover:bg-blue-500">
          <Plus size={17} />
          New Project
        </button>

        <button className="mt-3 flex w-full items-center gap-2 rounded-lg border border-slate-700 px-3 py-2 text-sm hover:bg-slate-800">
          <Search size={16} />
          Search projects...
        </button>
      </div>

      <div className="flex-1 overflow-y-auto px-3 py-2">
        <div className="mb-3 flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-slate-500">
          <span>Workspace</span>
          <ChevronDown size={15} />
        </div>

        <div className="space-y-1">
          {projects.map((project) => (
            <button
              key={project.id}
              className={`flex w-full items-center gap-2 rounded-lg px-3 py-2.5 text-left text-sm ${
                project.active
                  ? 'bg-blue-500/10 text-blue-400'
                  : 'text-slate-400 hover:bg-slate-800 hover:text-white'
              }`}
            >
              <FolderOpen size={16} />
              <span className="truncate">{project.name}</span>
            </button>
          ))}
        </div>

        <div className="mb-3 mt-8 text-xs font-semibold uppercase tracking-wider text-slate-500">
          Import / Export
        </div>

        <div className="space-y-1">
          <SidebarAction icon={<Upload size={16} />} label="Import JSON / SQL" />
          <SidebarAction icon={<Download size={16} />} label="Export Project" />
          <SidebarAction icon={<FileJson size={16} />} label="Export JSON" />
        </div>
      </div>

      <div className="border-t border-slate-800 p-3">
        <button className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm text-slate-400 hover:bg-slate-800 hover:text-white">
          <Settings size={17} />
          Settings
        </button>
        <div className="mt-3 rounded-lg bg-slate-800/70 p-3">
          <p className="text-sm font-medium text-white">Data Modeler</p>
          <p className="mt-1 text-xs text-slate-500">Local workspace · v1.0</p>
        </div>
      </div>
    </aside>
  )
}

function SidebarAction({ icon, label }) {
  return (
    <button className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-slate-400 hover:bg-slate-800 hover:text-white">
      {icon}
      {label}
    </button>
  )
}
