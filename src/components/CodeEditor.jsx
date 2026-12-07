
import { useEffect, useState } from 'react'
import { Code2, Play, RotateCcw } from 'lucide-react'
import CodeMirror from '@uiw/react-codemirror'
// import { autocompletion } from '@codemirror/autocomplete'
/*import {
  autocompletion,
  completionStatus,
} from '@codemirror/autocomplete'
*/ 

import { useProjectStore } from '../store/useProjectStore'
import { dslLanguageExtension } from '../editor/dslLanguage'
import { dslTheme } from '../editor/dslTheme'
import { dslAutocomplete } from '../editor/dslAutocomplete'

// import { keymap } from '@codemirror/view'
import { WandSparkles } from 'lucide-react'
import { formatDslCode } from '../editor/dslFormatter'

import { EditorView, keymap } from '@codemirror/view'
import { Prec } from '@codemirror/state'
import {
  autocompletion,
  completionStatus,
} from '@codemirror/autocomplete'

export default function CodeEditor({ onSchemaChange = () => {}, onRun = () => {} }) {
  const projects = useProjectStore((state) => state.projects)
  const activeProjectId = useProjectStore((state) => state.activeProjectId)
  const updateDslCode = useProjectStore((state) => state.updateDslCode)

  const activeProject =
    projects.find((project) => project.id === activeProjectId) ||
    projects[0]

  const [code, setCode] = useState(activeProject?.dslCode || '')

 /* useEffect(() => {
    setCode(activeProject?.dslCode || '')
  }, [activeProject?.id])*/

  useEffect(() => {
  setCode(activeProject?.dslCode || '')
}, [activeProject?.id, activeProject?.dslCode])
  
/* 
  const handleChange = (value) => {
    setCode(value)

    if (activeProject) {
      updateDslCode(activeProject.id, value)
    }
  }
*/
    
  const handleChange = (value) => {
  setCode(value)

  if (activeProject) {
    updateDslCode(activeProject.id, value)
  }

  onSchemaChange(value)
  }

 /* const handleReset = () => {
    if (!activeProject) return

    setCode(activeProject.dslCode)
  }
*/

  const handleReset = () => {
  if (!activeProject) return

  const resetCode = activeProject.dslCode

  setCode(resetCode)
  onSchemaChange(resetCode)
}
 /* 
  const handleRun = () => {
    if (!activeProject) return

    updateDslCode(activeProject.id, code)
    console.log('Running schema:', code)
  }
*/

  const handleRun = () => {
  if (!activeProject) return

  updateDslCode(activeProject.id, code)
  onRun(code)
  }

  
  const smartEnter = Prec.highest(
  keymap.of([
    {
      key: 'Enter',
      run(view) {
        // Let autocomplete accept the highlighted suggestion.
        if (completionStatus(view.state) === 'active') {
          return false
        }

        const selection = view.state.selection.main
        if (!selection.empty) return false

        const position = selection.head
        const line = view.state.doc.lineAt(position)
        const before = line.text.slice(0, position - line.from)
        const after = line.text.slice(position - line.from)

        const indent = line.text.match(/^\s*/)?.[0] || ''

        let insert
        let cursorOffset

        if (
          before.trimEnd().endsWith('{') &&
          after.trimStart().startsWith('}')
        ) {
          // Enter between {} creates an indented blank line
          // and moves the closing brace to its own line.
          insert = `\n${indent}  \n${indent}`
          cursorOffset = 1 + indent.length + 2
        } else {
          const nextIndent = before.trimEnd().endsWith('{')
            ? indent + '  '
            : after.trimStart().startsWith('}') && indent.length >= 2
              ? indent.slice(0, -2)
              : indent

          insert = `\n${nextIndent}`
          cursorOffset = insert.length
        }

        view.dispatch({
          changes: {
            from: position,
            to: position,
            insert,
          },
          selection: {
            anchor: position + cursorOffset,
          },
          userEvent: 'input',
        })

        return true
      },
    },
  ]),
)

  /* const extensions = [
    dslLanguageExtension,
    ...dslTheme,
    autocompletion({
      override: [dslAutocomplete],
      activateOnTyping: true,
      maxRenderedOptions: 12,
    }),
  ] */

  const extensions = [
  dslLanguageExtension,
  ...dslTheme,
  smartEnter,
  autocompletion({
    override: [dslAutocomplete],
    activateOnTyping: true,
    maxRenderedOptions: 12,
  }),
]
/*
  const handleFormat = () => {
  if (!activeProject) return

  const formatted = formatDslCode(code)

  setCode(formatted)
  updateDslCode(activeProject.id, formatted)
} */
const handleFormat = () => {
  if (!activeProject) return

  const formatted = formatDslCode(code)

  setCode(formatted)
  updateDslCode(activeProject.id, formatted)
  onSchemaChange(formatted)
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
    onClick={handleFormat}
    title="Format code"
    className="rounded p-1.5 text-slate-500 hover:bg-slate-800 hover:text-white"
  >
    <WandSparkles size={15} />
  </button>
          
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

      <div className="min-h-0 flex-1 overflow-hidden">
        <CodeMirror
          value={code}
          height="100%"
          minHeight="100%"
          maxHeight="100%"
          className="h-full"
          theme="dark"
          extensions={extensions}
          onChange={handleChange}
          basicSetup={{
            lineNumbers: true,
            foldGutter: true,
            highlightActiveLine: true,
            highlightActiveLineGutter: true,
            bracketMatching: true,
            closeBrackets: true,
            autocompletion: true,
            searchKeymap: true,
            tabSize: 2,
          }}
        />
      </div>

      <div className="flex h-8 shrink-0 items-center justify-between border-t border-slate-800 px-4 text-[11px] text-slate-500">
        <span>DSL · CodeMirror 6</span>
        <span>UTF-8</span>
      </div>
    </div>
  )
}

