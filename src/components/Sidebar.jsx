
import { useState } from 'react'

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
  Pencil,
  Copy,
  Trash2,
  X,
} from 'lucide-react'

import { useProjectStore } from '../store/useProjectStore'

export default function Sidebar({ onClose }) {
  const [search, setSearch] = useState('')

  const projects = useProjectStore((state) => state.projects)
  const activeProjectId = useProjectStore(
    (state) => state.activeProjectId
  )

  const createProject = useProjectStore(
    (state) => state.createProject
  )

  const setActiveProject = useProjectStore(
    (state) => state.setActiveProject
  )

  const renameProject = useProjectStore(
    (state) => state.renameProject
  )

  const duplicateProject = useProjectStore(
    (state) => state.duplicateProject
  )

  const deleteProject = useProjectStore(
    (state) => state.deleteProject
  )

  const handleCreate = () => {
    const name = window.prompt('Enter project name:')

    if (name?.trim()) {
      createProject(name.trim())
      onClose?.()
    }
  }

  const handleRename = (project) => {
    const name = window.prompt(
      'Rename project:',
      project.name
    )

    if (name?.trim()) {
      renameProject(project.id, name.trim())
    }
  }

  const handleDuplicate = (project) => {
    duplicateProject(project.id)
    onClose?.()
  }

  const handleDelete = (project) => {
    if (projects.length <= 1) {
      window.alert('You must keep at least one project.')
      return
    }

    const confirmed = window.confirm(
      `Delete "${project.name}"? This cannot be undone.`
    )

    if (confirmed) {
      deleteProject(project.id)
    }
  }

  const filteredProjects = projects.filter((project) =>
    project.name.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <aside className="flex h-full w-full flex-col border-r border-slate-800 bg-[#111827] text-slate-300">

      {/* Brand */}
      <div className="flex h-14 shrink-0 items-center justify-between border-b border-slate-800 px-4">
        <div className="flex items-center gap-2">
          <div className="rounded-lg bg-blue-600 p-2">
            <Database size={18} className="text-white" />
          </div>

          <span className="font-bold text-white">
            Data Modeler
          </span>
        </div>

        {onClose && (
          <button
            onClick={onClose}
            className="rounded p-2 hover:bg-slate-800"
          >
            <X size={18} />
          </button>
        )}
      </div>

      {/* Actions */}
      <div className="space-y-3 p-3">
        <button
          onClick={handleCreate}
          className="flex w-full items-center justify-center gap-2 rounded-lg bg-blue-600 px-3 py-2.5 text-sm font-medium text-white hover:bg-blue-500"
        >
          <Plus size={17} />
          New Project
        </button>

        <div className="flex items-center gap-2 rounded-lg border border-slate-700 px-3">
          <Search size={16} className="shrink-0 text-slate-500" />

          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search projects..."
            className="w-full bg-transparent py-2 text-sm text-white outline-none placeholder:text-slate-500"
          />
        </div>
      </div>

      {/* Project list */}
      <div className="flex-1 overflow-y-auto px-3 py-2">

        <div className="mb-3 flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-slate-500">
          <span>Workspace · {projects.length}</span>
          <ChevronDown size={15} />
        </div>

        <div className="space-y-1">
          {filteredProjects.map((project) => {
            const active = project.id === activeProjectId

            return (
              <div
                key={project.id}
                className={`group rounded-lg border ${
                  active
                    ? 'border-blue-500/20 bg-blue-500/10'
                    : 'border-transparent hover:bg-slate-800'
                }`}
              >
                <div className="flex items-center gap-1 p-1">

                  <button
                    onClick={() => {
                      setActiveProject(project.id)
                      onClose?.()
                    }}
                    className={`flex min-w-0 flex-1 items-center gap-2 rounded-md px-2 py-2 text-left text-sm ${
                      active
                        ? 'text-blue-400'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    <FolderOpen size={16} className="shrink-0" />

                    <span className="truncate">
                      {project.name}
                    </span>
                  </button>

                  <div className="flex shrink-0">
                    <button
                      onClick={() => handleRename(project)}
                      title="Rename"
                      className="rounded p-1.5 text-slate-500 hover:bg-slate-700 hover:text-white"
                    >
                      <Pencil size={13} />
                    </button>

                    <button
                      onClick={() => handleDuplicate(project)}
                      title="Duplicate"
                      className="rounded p-1.5 text-slate-500 hover:bg-slate-700 hover:text-white"
                    >
                      <Copy size={13} />
                    </button>

                    <button
                      onClick={() => handleDelete(project)}
                      title="Delete"
                      className="rounded p-1.5 text-slate-500 hover:bg-red-500/10 hover:text-red-400"
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                </div>
              </div>
            )
          })}

          {filteredProjects.length === 0 && (
            <p className="px-3 py-5 text-center text-xs text-slate-500">
              No projects found
            </p>
          )}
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

      {/* Footer */}
      <div className="shrink-0 border-t border-slate-800 p-3">
        <button className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm text-slate-400 hover:bg-slate-800 hover:text-white">
          <Settings size={17} />
          Settings
        </button>

        <div className="mt-3 rounded-lg bg-slate-800/70 p-3">
          <p className="text-sm font-medium text-white">
            Data Modeler
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Local workspace · v1.0
          </p>
        </div>
      </div>
    </aside>
  )
}

function SidebarAction({ icon, label }) {
  return (
    <button
      disabled
      title="Available in a later development step"
      className="flex w-full cursor-not-allowed items-center gap-2 rounded-lg px-3 py-2 text-sm text-slate-600"
    >
      {icon}
      {label}
    </button>
  )
}
