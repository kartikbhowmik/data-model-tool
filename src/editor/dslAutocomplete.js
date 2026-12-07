
const dataTypes = [
  'int', 'integer', 'tinyint', 'smallint', 'bigint',
  'decimal', 'numeric', 'float', 'double', 'real',
  'varchar', 'char', 'text', 'tinytext', 'mediumtext',
  'longtext', 'boolean', 'bool', 'date', 'datetime',
  'timestamp', 'time', 'year', 'json', 'binary',
  'varbinary', 'blob', 'enum', 'set', 'uuid',
]

const columnOptions = [
  { label: 'pk', detail: 'Primary key' },
  { label: 'unique', detail: 'Unique constraint' },
  { label: 'increment', detail: 'Auto increment' },
  { label: 'not null', detail: 'Not null constraint' },
  { label: 'unsigned', detail: 'Unsigned number' },
  { label: 'index', detail: 'Create index' },
  { label: 'default: ', detail: 'Default value' },
  { label: 'comment: ', detail: 'Column comment' },
]

const tableMetadata = [
  { label: 'icon: ', detail: 'Table icon name' },
  { label: 'color: ', detail: 'CSS color value' },
]

function createOptions(items, type = 'keyword') {
  return items.map((item) =>
    typeof item === 'string'
      ? { label: item, type }
      : { ...item, type },
  )
}

// Read table and column names from the current document.
function getTables(text) {
  const tables = []
  const lines = text.split('\n')

  let currentTable = null
  let braceDepth = 0

  for (const line of lines) {
    if (!currentTable) {
      const match = line.match(
        /^\s*([a-zA-Z_]\w*)\s*(?:\[[^\]]*\])?\s*\{\s*$/,
      )

      if (match) {
        currentTable = {
          name: match[1],
          columns: [],
        }
        braceDepth = 1
      }

      continue
    }

    if (line.trim() === '}') {
      braceDepth--
      if (braceDepth === 0) {
        tables.push(currentTable)
        currentTable = null
      }
      continue
    }

    if (braceDepth === 1) {
      const column = line.match(
        /^\s*([a-zA-Z_]\w*)\s+[a-zA-Z_]\w*(?:\([^)]*\))?/,
      )

      if (column) {
        currentTable.columns.push(column[1])
      }
    }

    if (line.includes('{')) braceDepth++
    if (line.includes('}')) braceDepth--
  }

  if (currentTable) tables.push(currentTable)

  return tables
}

function getOtherTableMetadata(text, currentTableName, key) {
  const values = []
  const tableRegex =
    /^\s*([a-zA-Z_]\w*)\s*\[([^\]]*)\]\s*\{/gm

  let match

  while ((match = tableRegex.exec(text)) !== null) {
    const tableName = match[1]
    const metadata = match[2]

    if (tableName === currentTableName) continue

    const valueMatch = metadata.match(
      new RegExp(`(?:^|,)\\s*${key}\\s*:\\s*([^,]+)`, 'i'),
    )

    if (valueMatch) {
      const value = valueMatch[1]
        .trim()
        .replace(/^["']|["']$/g, '')

      if (value && !values.includes(value)) {
        values.push(value)
      }
    }
  }

  return values
}

function getCurrentTable(text, position) {
  const beforeCursor = text.slice(0, position)
  const lines = beforeCursor.split('\n')

  let currentTable = null
  let depth = 0

  for (const line of lines) {
    if (depth === 0) {
      const match = line.match(
        /^\s*([a-zA-Z_]\w*)\s*(?:\[[^\]]*\])?\s*\{/,
      )

      if (match) {
        currentTable = match[1]
        depth = 1
      }
    } else {
      if (line.includes('{')) depth++
      if (line.includes('}')) {
        depth--
        if (depth === 0) currentTable = null
      }
    }
  }

  return currentTable
}

export function dslAutocomplete(context) {
  const doc = context.state.doc
  const position = context.pos
  const line = doc.lineAt(position)

  const before = line.text.slice(0, position - line.from)
  const word = context.matchBefore(/[a-zA-Z_]\w*/)
  const from = word ? word.from : position

  const text = doc.toString()
  const tables = getTables(text)
  const currentTableName = getCurrentTable(text, position)
  const currentTable = tables.find(
    (table) => table.name === currentTableName,
  )

// Table metadata and column options.
const metadataMatch = before.match(
  /^\s*([a-zA-Z_]\w*)\s*\[([^\]]*)$/,
)

if (metadataMatch) {
  const currentTableName = metadataMatch[1]
  const metadataText = metadataMatch[2]

  const valueMatch = metadataText.match(
    /(?:^|,)\s*(icon|color)\s*:\s*([^,]*)$/i,
  )

  if (valueMatch) {
    const key = valueMatch[1].toLowerCase()
    const typedValue = valueMatch[2].trim()

    const suggestions = getOtherTableMetadata(
      text,
      currentTableName,
      key,
    ).filter((value) =>
      value.toLowerCase().startsWith(typedValue.toLowerCase()),
    )

    const colonPosition = line.text.lastIndexOf(':', position - line.from)

    let completionFrom = line.from + colonPosition + 1

    while (
      completionFrom < position &&
      /\s/.test(doc.sliceString(completionFrom, completionFrom + 1))
    ) {
      completionFrom++
    }

    return {
      from: completionFrom,
      options: createOptions(suggestions, 'constant'),
      validFor: /^[a-zA-Z0-9_#().,%\s-]*$/,
    }
  }

  return {
    from,
    options: createOptions(tableMetadata, 'property'),
  }
}

// Column metadata options.
if (before.includes('[') && !before.includes(']')) {
  return {
    from,
    options: createOptions(columnOptions, 'property'),
  }
}
  // Relationship: table.column
  const reference = before.match(
    /([a-zA-Z_]\w*)\.([a-zA-Z_]\w*)?$/,
  )

  if (reference) {
    const table = tables.find(
      (item) => item.name === reference[1],
    )

    if (table) {
      return {
        from: line.from + before.lastIndexOf('.') + 1,
        options: createOptions(table.columns, 'property'),
      }
    }
  }

  // Relationship: table name on either side of an operator.
  const relationshipSide = before.match(
    /(?:^|[<>-])\s*([a-zA-Z_]\w*)?$/,
  )

  if (!currentTable && relationshipSide) {
    return {
      from,
      options: createOptions(
        tables.map((table) => table.name),
        'class',
      ),
    }
  }

  // Suggest data types after a new column name.
  if (
    currentTable &&
    /^\s*[a-zA-Z_]\w*\s+[a-zA-Z_]*$/.test(before)
  ) {
    return {
      from,
      options: createOptions(dataTypes, 'type'),
    }
  }

  // Suggest column names from OTHER tables.
if (
  currentTable &&
  /^\s*[a-zA-Z_]\w*$/.test(before)
) {
  const typedName = before.trim().toLowerCase()

  const otherTableColumns = [
    ...new Set(
      tables
        .filter((table) => table.name !== currentTable.name)
        .flatMap((table) => table.columns)
    ),
  ]

  const suggestions = otherTableColumns.filter(
    (column) =>
      column.toLowerCase().startsWith(typedName)
  )

  if (suggestions.length > 0) {
    return {
      from,
      options: createOptions(suggestions, 'property'),
      validFor: /^[a-zA-Z_]\w*$/,
    }
  }
}
  

  // Suggest table names at root level.
  if (
    !currentTable &&
    /^\s*[a-zA-Z_]*$/.test(before)
  ) {
    return {
      from,
      options: createOptions(
        tables.map((table) => table.name),
        'class',
      ),
    }
  }

  return null
}
