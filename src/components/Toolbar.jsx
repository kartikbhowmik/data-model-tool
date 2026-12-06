
import {
  Menu,
  Share2,
  Download,
  MoreHorizontal,
  ChevronDown,
  Cloud,
} from 'lucide-react'

export default function Toolbar({ onMenuClick, projectName }) {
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

        <button
          disabled
          className="flex cursor-not-allowed items-center gap-2 rounded-lg bg-blue-600/50 px-3 py-2 text-sm font-medium text-white/70"
        >
          <Download size={15} />
          <span className="hidden sm:inline">Export</span>
        </button>

        <button className="rounded-lg p-2 text-slate-400 hover:bg-slate-800">
          <MoreHorizontal size={19} />
        </button>
      </div>
    </header>
  )
}
