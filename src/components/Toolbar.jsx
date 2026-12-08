import {
  Menu,
  Share2,
  Download,
  Upload,
  MoreHorizontal,
  ChevronDown,
  Cloud,
} from 'lucide-react'

import { useState } from 'react'

export default function Toolbar({
  onMenuClick,
  projectName,
  onExport,
  onExportWorkspace,
  onExportPostgres,
  onImport,
  onRestoreWorkspace,
}) {
  const [exportOpen, setExportOpen] = useState(false)
  
  return (
    <header className="flex h-14 shrink-0 items-center justify-between border-b border-slate-800 bg-[#111827] px-3 md:px-5">

      <div className="flex min-w-0 items-center gap-3">
        <button
          onClick={onMenuClick}
          className="rounded-lg p-2 text-slate-400 hover:bg-slate-800 lg:hidden"
        >
          <Menu size={20} />
        </button>

        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <h1 className="truncate text-sm font-semibold text-white md:text-base">
              {projectName || 'Untitled Project'}
            </h1>

            <ChevronDown size={15} className="text-slate-500" />
          </div>

          <div className="mt-0.5 flex items-center gap-1 text-xs text-slate-500">
            <Cloud size={12} />
            Saved locally
          </div>
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-2">
        <button
          disabled
          className="hidden cursor-not-allowed items-center gap-2 rounded-lg border border-slate-700 px-3 py-2 text-sm text-slate-500 sm:flex"
        >
          <Share2 size={15} />
          Share
        </button>

        {/* <button
  onClick={onExport}
  className="flex items-center gap-2 rounded-lg bg-blue-600 px-3 py-2 text-sm font-medium text-white hover:bg-blue-500"
>
  <Download size={15} />
  <span className="hidden sm:inline">Export</span>
</button> */}

        <div className="relative">
          <button
  onClick={onImport}
  className="flex items-center gap-2 rounded-lg border border-slate-700 px-3 py-2 text-sm text-slate-300 hover:bg-slate-800"
>
  <Upload size={15} />
  <span className="hidden sm:inline">Import</span>
</button>
          
  <button
    onClick={() => setExportOpen((open) => !open)}
    className="flex items-center gap-2 rounded-lg bg-blue-600 px-3 py-2 text-sm font-medium text-white hover:bg-blue-500"
  >
    <Download size={15} />
    <span className="hidden sm:inline">Export</span>
    <ChevronDown size={14} />
  </button>

  {exportOpen && (
    <div className="absolute right-0 top-full z-50 mt-2 w-52 overflow-hidden rounded-lg border border-slate-700 bg-[#111827] shadow-xl">
      <button
        onClick={() => {
          onExport?.()
          setExportOpen(false)
        }}
        className="block w-full px-4 py-3 text-left text-sm text-slate-300 hover:bg-slate-800"
      >
        Export Active Project
      </button>

      <button
  onClick={() => {
    onExportPostgres?.()
    setExportOpen(false)
  }}
  className="block w-full px-4 py-3 text-left text-sm text-slate-300 hover:bg-slate-800"
>
  Export PostgreSQL SQL
</button>

      <button
        onClick={() => {
          onExportWorkspace?.()
          setExportOpen(false)
        }}
        className="block w-full px-4 py-3 text-left text-sm text-slate-300 hover:bg-slate-800"
      >
        Export Complete Workspace
      </button>
      <button
  onClick={() => {
    onRestoreWorkspace?.()
    setExportOpen(false)
  }}
  className="block w-full border-t border-slate-700 px-4 py-3 text-left text-sm text-amber-400 hover:bg-slate-800"
>
  Restore Workspace
</button>
    </div>
  )}
</div>

        

        <button className="rounded-lg p-2 text-slate-400 hover:bg-slate-800">
          <MoreHorizontal size={19} />
        </button>
      </div>
    </header>
  )
}
