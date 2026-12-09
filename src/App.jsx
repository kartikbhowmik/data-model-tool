import { useEffect, useState, useCallback, useRef } from 'react'

import Sidebar from './components/Sidebar'
import Toolbar from './components/Toolbar'
import CodeEditor from './components/CodeEditor'
import DocsEditor from './components/DocsEditor'
import ErdCanvas from './components/ErdCanvas'
import MobileNavigation from './components/MobileNavigation'

import { useProjectStore } from './store/useProjectStore'

import { parseDSL } from './utils/parser'

import {
  exportActiveProject,
  exportWorkspace,
  readJSONFile,
  validateImportData,
} from './utils/export'

import { downloadPostgresSQL } from './utils/postgresExport'

import { convertSQLToDSL } from './utils/sqlImport'

export default function App() {
  const [activeTab, setActiveTab] = useState('code')
  const [editorMode, setEditorMode] = useState('code')

const fileInputRef = useRef(null)
  const restoreFileInputRef = useRef(null)
  const sqlFileInputRef = useRef(null)

const importProjects = useProjectStore(
  (state) => state.importProjects
)

  const restoreWorkspace = useProjectStore(
  (state) => state.restoreWorkspace
)

const handleImport = async (event) => {
  const file = event.target.files?.[0]

  if (!file) return

  try {
    const data = await readJSONFile(file)
    const type = validateImportData(data)

    if (type === 'project') {
      const project = {
        ...data.project,
        id: crypto.randomUUID(),
        updatedAt: new Date().toISOString(),
        nodePositions: data.project.nodePositions || {},
        viewport: data.project.viewport || {
          x: 0,
          y: 0,
          zoom: 1,
        },
        markdownDoc: data.project.markdownDoc || '',
      }

      importProjects([project])

      alert('Project imported successfully!')
    } else {
      const projects = data.projects.map((project) => ({
        ...project,
        id: crypto.randomUUID(),
        updatedAt: new Date().toISOString(),
        nodePositions: project.nodePositions || {},
        viewport: project.viewport || {
          x: 0,
          y: 0,
          zoom: 1,
        },
        markdownDoc: project.markdownDoc || '',
      }))

      importProjects(projects)

      alert('Workspace projects imported successfully!')
    }
  } catch (error) {
    alert(error.message || 'Import failed.')
  }

  event.target.value = ''
}

  
const handleSQLImport = async (event) => {
  const file = event.target.files?.[0]

  if (!file) return

  try {
    if (!activeProject) {
      throw new Error('No active project found.')
    }

    const sql = await file.text()

    const convertedDSL = convertSQLToDSL(sql)

    const result = parseDSL(convertedDSL)

    if (!result.success) {
      throw new Error(
        `Generated DSL is invalid: ${result.error.message}`
      )
    }

    const confirmed = window.confirm(
      `Import SQL into "${activeProject.name}"? This will replace its current database schema.`
    )

    if (!confirmed) return

    useProjectStore.getState().updateDslCode(
      activeProject.id,
      convertedDSL
    )

    setSchema(result)
    setParseError(null)
    setActiveTab('canvas')

    alert('SQL imported successfully!')
  } catch (error) {
    alert(error.message || 'SQL import failed.')
  }

  event.target.value = ''
}

  

  
const handleRestoreWorkspace = async (event) => {
  const file = event.target.files?.[0]

  if (!file) return

  try {
    const data = await readJSONFile(file)
    const type = validateImportData(data)

    if (type !== 'workspace') {
      throw new Error(
        'Please select a valid workspace backup file.'
      )
    }

    const confirmed = window.confirm(
      'This will replace your entire current workspace. All existing projects will be replaced. Continue?'
    )

    if (!confirmed) return

    const projects = data.projects.map((project) => ({
      ...project,
      updatedAt: project.updatedAt || new Date().toISOString(),
      nodePositions: project.nodePositions || {},
      viewport: project.viewport || {
        x: 0,
        y: 0,
        zoom: 1,
      },
      markdownDoc: project.markdownDoc || '',
    }))

    restoreWorkspace(projects, data.activeProjectId)

    alert('Workspace restored successfully!')
  } catch (error) {
    alert(error.message || 'Workspace restoration failed.')
  }

  event.target.value = ''
}

  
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

      <input
  ref={fileInputRef}
  type="file"
  accept=".json,application/json"
  className="hidden"
  onChange={handleImport}
/>

      <input
  ref={sqlFileInputRef}
  type="file"
  accept="*/*"
  className="hidden"
  onChange={handleSQLImport}
/>

      <input
  ref={restoreFileInputRef}
  type="file"
  accept=".json,application/json"
  className="hidden"
  onChange={handleRestoreWorkspace}
/>

  <Toolbar
  projectName={activeProject?.name}
  onMenuClick={() => setActiveTab('projects')}
  onExport={() => exportActiveProject(activeProject)}
  onExportWorkspace={() =>
    exportWorkspace(projects, activeProjectId)
  }
    onExportPostgres={() =>
  downloadPostgresSQL(
    activeProject.dslCode,
    activeProject.name
  )
    }
    onImport={() => fileInputRef.current?.click()}
   onImportSQL={() => sqlFileInputRef.current?.click()} 
    onRestoreWorkspace={() =>
  restoreFileInputRef.current?.click()
    }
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
