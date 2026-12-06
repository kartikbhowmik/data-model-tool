
const DEFAULT_COLOR = '#64748b'
const DEFAULT_ICON = 'database'

// const VALID_OPERATORS = ['<>', '>', '<', '-']

function parseMetadata(metadata = '') {
  const result = {
    pk: false,
    unique: false,
    notNull: false,
    ref: null,
    icon: null,
    color: null,
  }

  const refMatch = metadata.match(
    /ref\s*:\s*(<>|>|<|-)\s*([a-zA-Z_][\w]*)\.([a-zA-Z_][\w]*)/
  )

  if (refMatch) {
    result.ref = {
      operator: refMatch[1],
      table: refMatch[2],
      column: refMatch[3],
    }
  }

  result.pk = /\bpk\b/i.test(metadata)
  result.unique = /\bunique\b/i.test(metadata)
  result.notNull = /\bnot\s+null\b/i.test(metadata)

  const iconMatch = metadata.match(
    /icon\s*:\s*([a-zA-Z0-9_-]+)/
  )

  if (iconMatch) {
    result.icon = iconMatch[1]
  }

  const colorMatch = metadata.match(
    /color\s*:\s*(#[0-9a-fA-F]{3,8})/
  )

  if (colorMatch) {
    result.color = colorMatch[1]
  }

  return result
}

function createError(line, message) {
  return {
    line,
    message,
  }
}

export function parseDSL(code = '') {
  const lines = code.split(/\r?\n/)

  const tables = []
  const relationships = []

  const tableNames = new Set()

  let currentTable = null
  let braceOpened = false

  for (let i = 0; i < lines.length; i++) {
    const rawLine = lines[i]
    const line = rawLine.trim()
    const lineNumber = i + 1

    // Ignore empty lines and comments
    if (!line || line.startsWith('//')) {
      continue
    }

    // Table declaration
    if (!currentTable) {
      const tableMatch = line.match(
        /^Table\s+([a-zA-Z_][\w]*)\s*(?:\[(.*?)\])?\s*\{\s*$/
      )

      if (!tableMatch) {
        return {
          success: false,
          tables,
          relationships,
          error: createError(
            lineNumber,
            'Expected a table declaration: Table table_name {'
          ),
        }
      }

      const [, tableName, metadata = ''] = tableMatch

      if (tableNames.has(tableName)) {
        return {
          success: false,
          tables,
          relationships,
          error: createError(
            lineNumber,
            `Duplicate table name: ${tableName}`
          ),
        }
      }

      const tableMetadata = parseMetadata(metadata)

      currentTable = {
        id: tableName,
        name: tableName,
        icon: tableMetadata.icon || DEFAULT_ICON,
        color: tableMetadata.color || DEFAULT_COLOR,
        columns: [],
      }

      tableNames.add(tableName)
      tables.push(currentTable)
      braceOpened = true

      continue
    }

    // Table closing brace
    if (line === '}') {
      currentTable = null
      braceOpened = false
      continue
    }

    // Unexpected closing brace
    if (line.includes('}')) {
      return {
        success: false,
        tables,
        relationships,
        error: createError(
          lineNumber,
          'Unexpected closing brace or invalid column declaration'
        ),
      }
    }

    // Column declaration
    const columnMatch = line.match(
      /^([a-zA-Z_][\w]*)\s+([a-zA-Z_][\w]*)(?:\s*\[(.*?)\])?\s*$/
    )

    if (!columnMatch) {
      return {
        success: false,
        tables,
        relationships,
        error: createError(
          lineNumber,
          'Invalid column declaration. Expected: column_name data_type [metadata]'
        ),
      }
    }

    const [, columnName, dataType, metadata = ''] = columnMatch

    if (
      currentTable.columns.some(
        (column) => column.name === columnName
      )
    ) {
      return {
        success: false,
        tables,
        relationships,
        error: createError(
          lineNumber,
          `Duplicate column: ${columnName}`
        ),
      }
    }

    const columnMetadata = parseMetadata(metadata)

    const column = {
      id: `${currentTable.id}.${columnName}`,
      name: columnName,
      type: dataType,
      pk: columnMetadata.pk,
      unique: columnMetadata.unique,
      notNull: columnMetadata.notNull,
      ref: columnMetadata.ref,
    }

    currentTable.columns.push(column)
  }

  // Check unclosed table
  if (braceOpened || currentTable) {
    return {
      success: false,
      tables,
      relationships,
      error: createError(
        lines.length,
        'Missing closing brace }'
      ),
    }
  }

  // Validate empty schema
  if (tables.length === 0) {
    return {
      success: false,
      tables: [],
      relationships: [],
      error: createError(1, 'No tables found in schema'),
    }
  }

  // Validate primary and foreign keys
  const tableMap = new Map(
    tables.map((table) => [table.name, table])
  )

  for (const table of tables) {
    for (const column of table.columns) {
      if (!column.ref) continue

      const targetTable = tableMap.get(column.ref.table)

      if (!targetTable) {
        return {
          success: false,
          tables,
          relationships,
          error: createError(
            lines.findIndex((line) =>
              line.includes(column.name)
            ) + 1,
            `Referenced table "${column.ref.table}" does not exist`
          ),
        }
      }

      const targetColumn = targetTable.columns.find(
        (item) => item.name === column.ref.column
      )

      if (!targetColumn) {
        return {
          success: false,
          tables,
          relationships,
          error: createError(
            1,
            `Referenced column "${column.ref.table}.${column.ref.column}" does not exist`
          ),
        }
      }

      relationships.push({
        id: `${table.name}-${column.name}-${targetTable.name}-${targetColumn.name}`,
        sourceTable: table.name,
        sourceColumn: column.name,
        targetTable: targetTable.name,
        targetColumn: targetColumn.name,
        operator: column.ref.operator,
      })
    }
  }

  return {
    success: true,
    tables,
    relationships,
    error: null,
  }
}
