
export function formatDslCode(code) {
  const lines = code.replace(/\r\n/g, '\n').split('\n')

  const tables = []
  const relationships = []

  let currentTable = null

  for (const originalLine of lines) {
    const line = originalLine.trim()

    // Remove empty lines for now.
    if (!line) continue

    // Relationship declaration.
    const relationshipMatch = line.match(
      /^([a-zA-Z_]\w*)\s*\.\s*([a-zA-Z_]\w*)\s*(<>|[<>-])\s*([a-zA-Z_]\w*)\s*\.\s*([a-zA-Z_]\w*)$/
    )

    if (relationshipMatch) {
      relationships.push(formatRelationship(relationshipMatch))
      continue
    }

    // Table declaration.
    if (!currentTable) {
      const tableMatch = line.match(
        /^([a-zA-Z_]\w*)\s*(?:\[([^\]]*)\])?\s*\{?$/
      )

      if (tableMatch) {
        currentTable = {
          name: tableMatch[1],
          metadata: tableMatch[2] || '',
          columns: [],
        }

        continue
      }
    }

    if (currentTable) {
      if (line.startsWith('}')) {
        tables.push(currentTable)
        currentTable = null
        continue
      }

      currentTable.columns.push(formatColumn(line))
    }
  }

  // Keep an unfinished table if the user is editing it.
  if (currentTable) {
    tables.push(currentTable)
  }

  const formattedTables = tables.map(formatTable)

  // Exactly one blank line between tables.
  let result = formattedTables.join('\n\n')

  // Exactly one blank line before the first relationship.
  // No blank lines between relationships.
  if (relationships.length) {
    if (result) result += '\n\n'
    result += relationships.join('\n')
  }

  // No trailing blank lines.
  return result.trimEnd() + (result.trim() ? '\n' : '')
}

function formatTable(table) {
  const metadata = formatMetadata(table.metadata)

  const declaration = metadata
    ? `${table.name} [${metadata}] {`
    : `${table.name} {`

  const columns = table.columns.map(
    (column) => `  ${column}`,
  )

  return [
    declaration,
    ...columns,
    '}',
  ].join('\n')
}

function formatMetadata(metadata) {
  if (!metadata.trim()) return ''

  return metadata
    .split(',')
    .map((item) => {
      const parts = item.split(':')

      if (parts.length < 2) return item.trim()

      const key = parts.shift().trim()
      const value = parts.join(':').trim()

      return `${key}: ${value}`
    })
    .join(', ')
}

function formatColumn(line) {
  const optionStart = line.indexOf('[')

  if (optionStart === -1) {
    return line.replace(/\s+/g, ' ').trim()
  }

  const definition = line
    .slice(0, optionStart)
    .replace(/\s+/g, ' ')
    .trim()

  const options = line
    .slice(optionStart + 1)
    .replace(/\]\s*$/, '')

  const formattedOptions = options
    .split(',')
    .map((option) => option.trim())
    .filter(Boolean)
    .join(', ')

  return `${definition} [${formattedOptions}]`
}

function formatRelationship(match) {
  const [, leftTable, leftColumn, operator, rightTable, rightColumn] =
    match

  return `${leftTable}.${leftColumn} ${operator} ${rightTable}.${rightColumn}`
}
