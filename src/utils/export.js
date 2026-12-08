
export function downloadJSON(data, filename) {
  const json = JSON.stringify(data, null, 2)

  const blob = new Blob([json], {
    type: 'application/json',
  })

  const url = URL.createObjectURL(blob)

  const link = document.createElement('a')
  link.href = url
  link.download = filename

  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)

  URL.revokeObjectURL(url)
}

export function exportActiveProject(project) {
  if (!project) return

  const data = {
    type: 'data-modeler-project',
    version: 1,
    exportedAt: new Date().toISOString(),
    project,
  }

  const filename = `${project.name
    .replace(/[^a-z0-9-_]/gi, '-')
    .toLowerCase()}.json`

  downloadJSON(data, filename)
}


export function exportWorkspace(projects, activeProjectId) {
  const data = {
    type: 'data-modeler-workspace',
    version: 1,
    exportedAt: new Date().toISOString(),
    activeProjectId,
    projects,
  }

  downloadJSON(data, 'data-modeler-workspace.json')
}



export function validateImportData(data) {
  if (!data || typeof data !== 'object') {
    throw new Error('Invalid JSON file.')
  }

  // Single project validation
  if (
    data.type === 'data-modeler-project' &&
    data.project
  ) {
    const project = data.project

    if (
      typeof project.name !== 'string' ||
      typeof project.dslCode !== 'string'
    ) {
      throw new Error('Invalid project data.')
    }

    return 'project'
  }

  // Workspace validation
  if (
    data.type === 'data-modeler-workspace' &&
    Array.isArray(data.projects)
  ) {
    if (data.projects.length === 0) {
      throw new Error('Workspace contains no projects.')
    }

    const validProjects = data.projects.every(
      (project) =>
        project &&
        typeof project.id === 'string' &&
        project.id.trim() !== '' &&
        typeof project.name === 'string' &&
        typeof project.dslCode === 'string'
    )

    if (!validProjects) {
      throw new Error('Workspace contains invalid projects.')
    }

    const projectIds = data.projects.map(
      (project) => project.id
    )

    if (new Set(projectIds).size !== projectIds.length) {
      throw new Error('Workspace contains duplicate project IDs.')
    }

    if (
      typeof data.activeProjectId !== 'string' ||
      !projectIds.includes(data.activeProjectId)
    ) {
      throw new Error('Workspace has an invalid active project.')
    }

    return 'workspace'
  }

  throw new Error('Unsupported JSON file format.')
}


export function readJSONFile(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()

    reader.onload = () => {
      try {
        resolve(JSON.parse(reader.result))
      } catch {
        reject(new Error('The selected file is not valid JSON.'))
      }
    }

    reader.onerror = () => {
      reject(new Error('Unable to read the selected file.'))
    }

    reader.readAsText(file)
  })
}
