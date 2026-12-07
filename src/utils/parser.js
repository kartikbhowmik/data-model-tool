
function createError(line, message) {
  return { line, message }
}

function splitMetadata(value = '') {
  const parts = []
  let current = ''
  let quote = null
  let depth = 0

  for (const char of value) {
    if ((char === '"' || char === "'") && (!quote || quote === char)) {
      quote = quote ? null : char
    }

    if (!quote) {
      if (char === '(') depth++
      if (char === ')') depth--

      if (char === ',' && depth === 0) {
        parts.push(current.trim())
        current = ''
        continue
      }
    }

    current += char
  }

  if (current.trim()) parts.push(current.trim())
  return parts
}

function cleanValue(value) {
  const trimmed = value.trim()

  if (
    (trimmed.startsWith('"') && trimmed.endsWith('"')) ||
    (trimmed.startsWith("'") && trimmed.endsWith("'"))
  ) {
    return trimmed.slice(1, -1)
  }

  return trimmed
}

function parseMetadata(metadata = '') {
  const result = {
    pk: false,
    unique: false,
    notNull: false,
    autoIncrement: false,
    unsigned: false,
    index: false,
    default: null,
    comment: null,
    icon: null,
    color: null,
    options: [],
  }

  for (const item of splitMetadata(metadata)) {
    const [rawKey, ...rawValue] = item.split(':')
    const key = rawKey.trim().toLowerCase()
    const value = cleanValue(rawValue.join(':'))

    switch (key) {
      case 'pk':
      case 'primary':
      case 'primary key':
        result.pk = true
        break
      case 'unique':
        result.unique = true
        break
      case 'not null':
      case 'not_null':
        result.notNull = true
        break
      case 'increment':
      case 'auto_increment':
      case 'autoincrement':
        result.autoIncrement = true
        break
      case 'unsigned':
        result.unsigned = true
        break
      case 'index':
        result.index = true
        break
      case 'default':
        result.default = value
        break
      case 'comment':
        result.comment = value
        break
      case 'icon':
        result.icon = value
        break
      case 'color':
        result.color = value
        break
      default:
        result.options.push(item.trim())
    }
  }

  return result
}

export function parseDSL(code = '') {
  const lines = code.split(/\r?\n/)
  const tables = []
  const relationships = []
  const tableNames = new Set()
  const relationshipIds = new Set()

  let currentTable = null
  let tableLine = 1

  function fail(line, message) {
    return {
      success: false,
      tables,
      relationships,
      error: createError(line, message),
    }
  }

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim()
    const lineNumber = i + 1

    if (!line || line.startsWith('//')) continue

    if (currentTable && line === '}') {
      currentTable = null
      continue
    }

    if (line.includes('{') || line.includes('}')) {
      if (currentTable) {
        return fail(lineNumber, 'Invalid table declaration or unexpected brace')
      }
    }

    if (!currentTable) {
      const tableMatch = line.match(
        /^([a-zA-Z_][\w]*)\s*(?:\[(.*)\])?\s*\{$/
      )

      if (tableMatch) {
        const [, tableName, metadata = ''] = tableMatch

        if (tableNames.has(tableName)) {
          return fail(lineNumber, `Duplicate table name: ${tableName}`)
        }

        const tableMetadata = parseMetadata(metadata)

        currentTable = {
          id: tableName,
          name: tableName,
          icon: tableMetadata.icon || 'database',
          color: tableMetadata.color || 'slategray',
          columns: [],
          line: lineNumber,
        }

        tableLine = lineNumber
        tableNames.add(tableName)
        tables.push(currentTable)
        continue
      }

      const relationshipMatch = line.match(
        /^([a-zA-Z_][\w]*)\.([a-zA-Z_][\w]*)\s*(<>|>|<|-)\s*([a-zA-Z_][\w]*)\.([a-zA-Z_][\w]*)$/
      )

      if (relationshipMatch) {
        const [
          ,
          leftTable,
          leftColumn,
          operator,
          rightTable,
          rightColumn,
        ] = relationshipMatch

        const id = `${leftTable}.${leftColumn}${operator}${rightTable}.${rightColumn}`

        if (relationshipIds.has(id)) {
          return fail(lineNumber, 'Duplicate relationship')
        }

        relationshipIds.add(id)

        relationships.push({
          id,
          sourceTable: leftTable,
          sourceColumn: leftColumn,
          targetTable: rightTable,
          targetColumn: rightColumn,
          operator,
          line: lineNumber,
        })
        continue
      }

      return fail(
        lineNumber,
        'Expected a table declaration or relationship, e.g. users.id < orders.user_id'
      )
    }

    const columnMatch = line.match(
      /^([a-zA-Z_][\w]*)\s+([a-zA-Z_][\w]*(?:\([^)]*\))?)(?:\s+\[(.*)\])?$/
    )

    if (!columnMatch) {
      return fail(
        lineNumber,
        'Invalid column. Expected: column_name data_type [options]'
      )
    }

    const [, columnName, dataType, metadata = ''] = columnMatch

    if (currentTable.columns.some((column) => column.name === columnName)) {
      return fail(lineNumber, `Duplicate column: ${columnName}`)
    }

    const parsed = parseMetadata(metadata)

    currentTable.columns.push({
      id: `${currentTable.name}.${columnName}`,
      name: columnName,
      type: dataType,
      pk: parsed.pk,
      unique: parsed.unique,
      notNull: parsed.notNull,
      autoIncrement: parsed.autoIncrement,
      unsigned: parsed.unsigned,
      index: parsed.index,
      default: parsed.default,
      comment: parsed.comment,
      options: parsed.options,
      ref: null,
      line: lineNumber,
    })
  }

  if (currentTable) {
    return fail(
      tableLine,
      `Missing closing brace } for table "${currentTable.name}"`
    )
  }

  if (tables.length === 0) {
    return fail(1, 'No tables found in schema')
  }

  const tableMap = new Map(tables.map((table) => [table.name, table]))

  for (const relationship of relationships) {
    const leftTable = tableMap.get(relationship.sourceTable)
    const rightTable = tableMap.get(relationship.targetTable)

    if (!leftTable) {
      return fail(
        relationship.line,
        `Referenced table "${relationship.sourceTable}" does not exist`
      )
    }

    if (!rightTable) {
      return fail(
        relationship.line,
        `Referenced table "${relationship.targetTable}" does not exist`
      )
    }

    const leftColumn = leftTable.columns.find(
      (column) => column.name === relationship.sourceColumn
    )

    const rightColumn = rightTable.columns.find(
      (column) => column.name === relationship.targetColumn
    )

    if (!leftColumn) {
      return fail(
        relationship.line,
        `Column "${relationship.sourceTable}.${relationship.sourceColumn}" does not exist`
      )
    }

    if (!rightColumn) {
      return fail(
        relationship.line,
        `Column "${relationship.targetTable}.${relationship.targetColumn}" does not exist`
      )
    }

    relationship.sourceColumnId = leftColumn.id
    relationship.targetColumnId = rightColumn.id

    relationship.cardinality = {
      '<': 'one-to-many',
      '>': 'many-to-one',
      '-': 'one-to-one',
      '<>': 'many-to-many',
    }[relationship.operator]
  }

  return {
    success: true,
    tables,
    relationships,
    error: null,
  }
}
