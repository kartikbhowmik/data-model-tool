
import { useState } from 'react'

import {
  Database,
  FolderOpen,
  Plus,
  Search,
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
            React Data Modeler
          </span>
        </div>

        {onClose && (
          <button
  onClick={onClose}
  aria-label="Close sidebar"
  className="flex h-10 w-10 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-800 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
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
    aria-label="Search projects"
    className="w-full min-w-0 bg-transparent py-2 text-sm text-white outline-none placeholder:text-slate-500"
  />

  {search && (
    <button
      onClick={() => setSearch('')}
      aria-label="Clear project search"
      className="shrink-0 rounded p-1 text-slate-500 hover:bg-slate-700 hover:text-white"
    >
      <X size={14} />
    </button>
  )}
</div>
      </div>

      {/* Project list */}
      <div className="flex-1 overflow-y-auto px-3 py-2">

        <div className="mb-3 flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-slate-500">
          <span>Workspace · {projects.length}</span>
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
                    className={`flex min-w-0 flex-1 items-center gap-2 rounded-md px-2 py-2 text-left text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${
                      active
                        ? 'text-blue-400'
                        : 'text-slate-400 hover:text-white'
                    }`}
                    aria-current={active ? 'page' : undefined}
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
                      className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-700 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                      aria-label="Rename project"
                    >
                      <Pencil size={13} />
                    </button>

                    <button
                      onClick={() => handleDuplicate(project)}
                      title="Duplicate"
                      className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-700 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                      aria-label="Duplicate project"
                    >
                      <Copy size={13} />
                    </button>

                    <button
                      onClick={() => handleDelete(project)}
                      title="Delete"
                      className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-500 hover:bg-red-500/10 hover:text-red-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                      aria-label="Delete project"
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                </div>
              </div>
            )
          })}

          {filteredProjects.length === 0 && (
  <div className="flex flex-col items-center gap-2 px-3 py-8 text-center">
    <FolderOpen size={24} className="text-slate-600" />

    <p className="text-sm font-medium text-slate-400">
      No projects found
    </p>

    <p className="text-xs text-slate-600">
      Try another search term.
    </p>

    {search && (
      <button
        onClick={() => setSearch('')}
        className="mt-1 text-xs font-medium text-blue-400 hover:text-blue-300"
      >
        Clear search
      </button>
    )}
  </div>
)}
        </div>
      </div>

      {/* Footer */}
      <div className="shrink-0 border-t border-slate-800 p-3">
        <div className="mt-3 rounded-lg bg-slate-800/70 p-3">
          <p className="text-sm font-medium text-white">
  React Data Modeler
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
