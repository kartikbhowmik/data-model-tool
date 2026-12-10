import {
  Menu,
  Download,
  Upload,
  Cloud,
  FileJson,
  Files,
  RotateCcw,
} from 'lucide-react'

import { SiPostgresql } from '@icons-pack/react-simple-icons'

import { useEffect, useRef, useState } from 'react'

export default function Toolbar({
  onMenuClick,
  projectName,
  onExport,
  onExportWorkspace,
  onExportPostgres,
  onImport,
  onImportSQL,
  onRestoreWorkspace,
}) {
  const [exportOpen, setExportOpen] = useState(false)
  const [importOpen, setImportOpen] = useState(false)

  const dropdownRef = useRef(null)

  useEffect(() => {
    function handleClickOutside(event) {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target)
      ) {
        setImportOpen(false)
        setExportOpen(false)
      }
    }

    function handleEscape(event) {
      if (event.key === 'Escape') {
        setImportOpen(false)
        setExportOpen(false)
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    document.addEventListener('keydown', handleEscape)

    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
      document.removeEventListener('keydown', handleEscape)
    }
  }, [])

  return (
    <header className="relative z-50 flex h-14 w-full shrink-0 items-center justify-between gap-2 border-b border-slate-800 bg-[#111827] px-4 sm:px-4 md:px-5">

      {/* Left: Project information */}
      <div className="flex min-w-0 flex-1 items-center gap-2">
        <button
          onClick={onMenuClick}
          aria-label="Open navigation menu"
          className="hidden rounded-lg p-2 text-slate-400 hover:bg-slate-800 lg:flex"
        >
          <Menu size={20} />
        </button>

        <div className="min-w-0">
          <h1 className="truncate text-sm font-semibold text-white md:text-base">
            {projectName || 'Untitled Project'}
          </h1>

          <div className="mt-0.5 flex items-center gap-1 text-[11px] text-slate-500 sm:text-xs">
            <Cloud size={12} />
            <span>Saved locally</span>
          </div>
        </div>
      </div>

      {/* Right: Import and Export */}
      <div
        className="relative flex shrink-0 items-center gap-4 sm:gap-2"
        ref={dropdownRef}
      >
        {/* Import */}
        <div className="relative">
          <div className="flex items-center hover:bg-gray-800 rounded-lg border border-gray-800">
            <button
              onClick={() => {
                setImportOpen((open) => !open)
                setExportOpen(false)
              }}
              className="flex h-9 items-center gap-1 rounded-l-lg px-2 text-xs font-medium text-slate-300 sm:gap-2 sm:px-3 sm:text-sm"
            >
              <Upload size={15} />
              <span className="hidden sm:inline">Import</span>
            </button>

            
          </div>

          {importOpen && (
            <div className="absolute right-0 top-full z-50 mt-2 w-56 rounded-lg border border-slate-700 bg-[#111827] py-1 shadow-xl">
              <button
  onClick={() => {
    onImport()
    setImportOpen(false)
  }}
  className="flex w-full items-center gap-3 px-4 py-3 text-left text-sm text-slate-300 hover:bg-slate-800"
>
  <FileJson size={16} />
  JSON
</button>

<button
  onClick={() => {
    onImportSQL()
    setImportOpen(false)
  }}
  className="flex w-full items-center gap-3 px-4 py-3 text-left text-sm text-slate-300 hover:bg-slate-800"
>
  <SiPostgresql size={16} />
  PostgreSQL
</button>
            </div>
          )}
        </div>

        {/* Export */}
        <div className="relative">
          <button
            onClick={() => {
              setExportOpen((open) => !open)
              setImportOpen(false)
            }}
            className="flex h-9 items-center gap-1 rounded-lg bg-blue-600 px-2 text-xs font-medium text-white hover:bg-blue-500 sm:gap-2 sm:px-3 sm:text-sm"
            aria-label="Export options"
            aria-expanded={exportOpen}
          >
            <Download size={15} />
            <span className="hidden sm:inline">Export</span>
          </button>

          {exportOpen && (
            <div className="absolute right-0 top-full z-50 mt-2 w-52 overflow-hidden rounded-lg border border-slate-700 bg-[#111827] shadow-xl">
              <button
  onClick={() => {
    onExport?.()
    setExportOpen(false)
  }}
  className="flex w-full items-center gap-3 px-4 py-3 text-left text-sm text-slate-300 hover:bg-slate-800"
>
  <FileJson size={16} />
  JSON ({projectName})
</button>

<button
  onClick={() => {
    onExportPostgres?.()
    setExportOpen(false)
  }}
  className="flex w-full items-center gap-3 px-4 py-3 text-left text-sm text-slate-300 hover:bg-slate-800"
>
  <SiPostgresql size={16} />
  PostgreSQL ({projectName})
</button>

<button
  onClick={() => {
    onExportWorkspace?.()
    setExportOpen(false)
  }}
  className="flex w-full items-center gap-3 px-4 py-3 text-left text-sm text-slate-300 hover:bg-slate-800"
>
  <Files size={16} />
  JSON (All Workspace)
</button>

<button
  onClick={() => {
    onRestoreWorkspace?.()
    setExportOpen(false)
  }}
  className="flex w-full items-center gap-3 border-t border-slate-700 px-4 py-3 text-left text-sm text-amber-400 hover:bg-slate-800"
>
  <RotateCcw size={16} />
  Restore Workspace
</button>
            </div>
          )}
        </div>
      </div>
    </header>
  )
}
