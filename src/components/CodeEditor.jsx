
import { useEffect, useState } from 'react'
import { Code2, Play, RotateCcw } from 'lucide-react'
import { useProjectStore } from '../store/useProjectStore'

export default function CodeEditor() {
  const projects = useProjectStore((state) => state.projects)
  const activeProjectId = useProjectStore((state) => state.activeProjectId)
  const updateDslCode = useProjectStore((state) => state.updateDslCode)

  const activeProject =
    projects.find((project) => project.id === activeProjectId) ||
    projects[0]

  const [code, setCode] = useState(activeProject?.dslCode || '')

  // Update editor when switching projects
  useEffect(() => {
    setCode(activeProject?.dslCode || '')
  }, [activeProject?.id, activeProject?.dslCode])

  const handleCodeChange = (event) => {
    const newCode = event.target.value

    setCode(newCode)

    if (activeProject) {
      updateDslCode(activeProject.id, newCode)
    }
  }

  const handleReset = () => {
    if (!activeProject) return

    setCode(activeProject.dslCode)
  }

  const handleRun = () => {
    if (!activeProject) return

    updateDslCode(activeProject.id, code)
    console.log('Running schema:', code)
  }

  return (
    <div className="flex h-full flex-col bg-[#0b1120]">
      <div className="flex h-11 shrink-0 items-center justify-between border-b border-slate-800 px-4">
        <div className="flex items-center gap-2 text-sm font-medium text-slate-300">
          <Code2 size={16} className="text-blue-400" />
          Schema Code
        </div>

        <div className="flex gap-2">
          <button
            onClick={handleReset}
            title="Reset code to saved project schema"
            className="rounded p-1.5 text-slate-500 hover:bg-slate-800 hover:text-white"
          >
            <RotateCcw size={15} />
          </button>

          <button
            onClick={handleRun}
            className="flex items-center gap-1 rounded-md bg-emerald-600/15 px-2 py-1 text-xs text-emerald-400 hover:bg-emerald-600/25"
          >
            <Play size={13} />
            Run
          </button>
        </div>
      </div>

      <textarea
        value={code}
        onChange={handleCodeChange}
        spellCheck={false}
        className="min-h-0 flex-1 resize-none bg-transparent p-4 font-mono text-[13px] leading-6 text-slate-300 outline-none selection:bg-blue-500/30"
      />

      <div className="flex h-8 shrink-0 items-center justify-between border-t border-slate-800 px-4 text-[11px] text-slate-500">
        <span>DSL · Plain Text</span>
        <span>UTF-8</span>
      </div>
    </div>
  )
}
