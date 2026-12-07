import { useEffect, useState, useCallback } from 'react'

import Sidebar from './components/Sidebar'
import Toolbar from './components/Toolbar'
import CodeEditor from './components/CodeEditor'
import DocsEditor from './components/DocsEditor'
import ErdCanvas from './components/ErdCanvas'
import MobileNavigation from './components/MobileNavigation'

import { useProjectStore } from './store/useProjectStore'

import { parseDSL } from './utils/parser'

export default function App() {
  const [activeTab, setActiveTab] = useState('code')
  const [editorMode, setEditorMode] = useState('code')

  const projects = useProjectStore((state) => state.projects)

  const activeProjectId = useProjectStore(
    (state) => state.activeProjectId
  )

  const activeProject =
    projects.find((project) => project.id === activeProjectId) ||
    projects[0]

  // Store the last valid schema for the ERD canvas.
const [schema, setSchema] = useState(() =>
  parseDSL(activeProject?.dslCode || '')
)

const [parseError, setParseError] = useState(null)

// Parse the current project when switching projects.
useEffect(() => {
  const result = parseDSL(activeProject?.dslCode || '')

  if (result.success) {
    setSchema(result)
    setParseError(null)
  } else {
    setParseError(result.error)
  }
}, [activeProject?.id])

// Parse whenever the editor content changes.
const handleSchemaChange = (code) => {
  const result = parseDSL(code)

  if (result.success) {
    setSchema(result)
    setParseError(null)
  } else {
    setParseError(result.error)
  }
}

  const handleDocsChange = useCallback(
  (markdownDoc) => {
    if (!activeProject) return

    useProjectStore.getState().updateMarkdownDoc(
      activeProject.id,
      markdownDoc
    )
  },
  [activeProject?.id]
)

  const handleRelationshipCreate = useCallback(
  (connection, cardinality) => {
    if (!activeProject) return

    const operators = {
      'one-to-many': '<',
      'many-to-one': '>',
      'one-to-one': '-',
      'many-to-many': '<>',
    }

    const operator = operators[cardinality]

    if (!operator) return

    const sourceParts = connection.sourceHandle
      ?.replace(/-(source|target)$/, '')
      .split('.')

    const targetParts = connection.targetHandle
      ?.replace(/-(source|target)$/, '')
      .split('.')

    if (
      !sourceParts ||
      !targetParts ||
      sourceParts.length !== 2 ||
      targetParts.length !== 2
    ) {
      return
    }

    const relationshipLine =
      `${sourceParts[0]}.${sourceParts[1]} ${operator} ` +
      `${targetParts[0]}.${targetParts[1]}`

    const currentCode = activeProject.dslCode.trimEnd()

    const updatedCode = `${currentCode}\n${relationshipLine}`

    const result = parseDSL(updatedCode)

    if (!result.success) {
      alert(result.error.message)
      return
    }

    useProjectStore.getState().updateDslCode(
      activeProject.id,
      updatedCode
    )

    handleSchemaChange(updatedCode)
  },
  [activeProject, handleSchemaChange]
)

  return (
    <div className="flex h-[100dvh] flex-col overflow-hidden bg-[#0b1120] text-slate-200">

      <Toolbar
        projectName={activeProject?.name}
        onMenuClick={() => setActiveTab('projects')}
      />

      <div className="flex min-h-0 flex-1">

        {/* Desktop Sidebar */}
        <div className="hidden w-60 shrink-0 lg:block">
          <Sidebar />
        </div>

        {/* Desktop Editor */}
        <section className="hidden w-[360px] shrink-0 flex-col border-r border-slate-800 lg:flex">

          <div className="flex h-11 shrink-0 border-b border-slate-800 bg-[#111827]">
            <button
              onClick={() => setEditorMode('code')}
              className={`flex-1 text-sm ${
                editorMode === 'code'
                  ? 'border-b-2 border-blue-500 text-blue-400'
                  : 'text-slate-500 hover:text-white'
              }`}
            >
              Code
            </button>

            <button
              onClick={() => setEditorMode('docs')}
              className={`flex-1 text-sm ${
                editorMode === 'docs'
                  ? 'border-b-2 border-blue-500 text-blue-400'
                  : 'text-slate-500 hover:text-white'
              }`}
            >
              Documentation
            </button>
          </div>

          <div className="min-h-0 flex-1">
            {editorMode === 'code'
              ? <CodeEditor
  onSchemaChange={handleSchemaChange}
  onRun={handleSchemaChange}
/>
              : <DocsEditor
  value={activeProject?.markdownDoc || ''}
  onChange={handleDocsChange}
/>
            }
          </div>
        </section>

        {/* Desktop Canvas */}
        <main className="hidden min-w-0 flex-1 lg:block">
          <ErdCanvas
  schema={schema}
  error={parseError}
            onRelationshipCreate={handleRelationshipCreate}
/>
        </main>

        {/* Mobile Projects */}
        {activeTab === 'projects' && (
          <div className="min-h-0 flex-1 lg:hidden">
            <Sidebar onClose={() => setActiveTab('code')} />
          </div>
        )}

        {/* Mobile Code */}
        {activeTab === 'code' && (
          <main className="min-h-0 flex-1 lg:hidden overflow-hidden">
            <CodeEditor
  onSchemaChange={handleSchemaChange}
  onRun={handleSchemaChange}
/>
          </main>
        )}

        {/* Mobile Canvas */}
        {activeTab === 'canvas' && (
          <main className="min-h-0 flex-1 lg:hidden">
            <ErdCanvas
  schema={schema}
  error={parseError}
              onRelationshipCreate={handleRelationshipCreate}
/>
          </main>
        )}

        {/* Mobile Docs */}
        {activeTab === 'docs' && (
          <main className="min-h-0 flex-1 lg:hidden">
            <DocsEditor
  value={activeProject?.markdownDoc || ''}
  onChange={handleDocsChange}
/>
          </main>
        )}

      </div>

      <MobileNavigation
        activeTab={activeTab}
        onChange={setActiveTab}
      />
    </div>

  )
}
