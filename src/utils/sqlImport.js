
function splitSQLDefinitions(value) {
  const parts = []
  let current = ''
  let depth = 0
  let quote = null

  for (const char of value) {
    if (
      (char === "'" || char === '"') &&
      (!quote || quote === char)
    ) {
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

  if (current.trim()) {
    parts.push(current.trim())
  }

  return parts
}


function normalizeSQLType(type) {
  return type
    .trim()
    .replace(/\s+/g, ' ')
    .replace(/\bcharacter varying\b/gi, 'VARCHAR')
    .replace(/\bcharacter\b/gi, 'CHAR')
    .replace(/\bdouble precision\b/gi, 'DOUBLE')
    .replace(/\btimestamp without time zone\b/gi, 'TIMESTAMP')
    .replace(/\btimestamp with time zone\b/gi, 'TIMESTAMPTZ')
}


function quoteDSLValue(value) {
  if (/^'.*'$/.test(value)) {
    return `"${value.slice(1, -1).replace(/"/g, '\\"')}"`
  }

  return value
}


function extractCreateTableStatements(sql) {
  const statements = []
  const pattern =
    /CREATE\s+TABLE\s+(?:IF\s+NOT\s+EXISTS\s+)?((?:"[^"]+"|[a-zA-Z_][\w]*)(?:\s*\.\s*(?:"[^"]+"|[a-zA-Z_][\w]*))?)\s*\(/gi

  let match

  while ((match = pattern.exec(sql)) !== null) {
    const rawName = match[1]
    const tableName = rawName
      .split('.')
      .pop()
      .trim()
      .replace(/^"|"$/g, '')

    const openIndex = pattern.lastIndex
    let depth = 1
    let quote = null
    let bodyEnd = -1

    for (let i = openIndex; i < sql.length; i++) {
      const char = sql[i]

      if (
        (char === "'" || char === '"') &&
        (!quote || quote === char)
      ) {
        if (quote === char && sql[i + 1] === char) {
          i++
          continue
        }

        quote = quote ? null : char
        continue
      }

      if (quote) continue

      if (char === '(') depth++

      if (char === ')') {
        depth--

        if (depth === 0) {
          bodyEnd = i
          break
        }
      }
    }

    if (bodyEnd === -1) {
      throw new Error(
        `Unclosed CREATE TABLE definition: ${tableName}`
      )
    }

    statements.push({
      tableName,
      body: sql.slice(openIndex, bodyEnd).trim(),
    })

    pattern.lastIndex = bodyEnd + 1
  }

  return statements
}




function parseSQLColumn(definition) {
  const match = definition.match(
    /^("(?:[^"]|"")*"|[a-zA-Z_][\w$]*)\s+(.+)$/s
  )

  if (!match) return null

  const columnName = match[1]
    .replace(/^"|"$/g, '')
    .replace(/""/g, '"')

  let rest = match[2].trim()

  const typeMatch = rest.match(
    /^(DOUBLE\s+PRECISION|CHARACTER\s+VARYING|TIMESTAMP\s+(?:WITH|WITHOUT)\s+TIME\s+ZONE|TIME\s+(?:WITH|WITHOUT)\s+TIME\s+ZONE|[a-zA-Z][\w$]*(?:\s*\([^)]*\))?(?:\[\])?)/i
  )

  if (!typeMatch) return null

  let type = normalizeSQLType(typeMatch[1])
  rest = rest.slice(typeMatch[0].length).trim()

  const metadata = []

  if (/^BIGSERIAL$/i.test(type)) {
    type = 'BIGINT'
    metadata.push('increment')
  } else if (/^SMALLSERIAL$/i.test(type)) {
    type = 'SMALLINT'
    metadata.push('increment')
  } else if (/^SERIAL$/i.test(type)) {
    type = 'INTEGER'
    metadata.push('increment')
  }

  if (/\bPRIMARY\s+KEY\b/i.test(rest)) {
    metadata.push('pk')
  }

  if (/\bUNIQUE\b/i.test(rest)) {
    metadata.push('unique')
  }

  if (/\bNOT\s+NULL\b/i.test(rest)) {
    metadata.push('not null')
  }

  if (
    /\bGENERATED\s+(?:BY\s+DEFAULT|ALWAYS)\s+AS\s+IDENTITY\b/i.test(rest)
  ) {
    metadata.push('increment')
  }

  const defaultSearch = rest.replace(
    /\bGENERATED\s+(?:BY\s+DEFAULT|ALWAYS)\s+AS\s+IDENTITY\b/gi,
    ''
  )

  const defaultMatch = defaultSearch.match(
    /\bDEFAULT\s+((?:'[^']*(?:''[^']*)*')|(?:\([^)]*\))|(?:[^\s,]+))/i
  )

  if (defaultMatch) {
    metadata.push(`default: ${quoteDSLValue(defaultMatch[1])}`)
  }

  return {
    name: columnName,
    type,
    metadata,
  }
}




function parseSQLConstraint(definition) {
  const primaryMatch = definition.match(
    /^CONSTRAINT\s+(?:"([^"]+)"|([a-zA-Z_][\w$]*))\s+PRIMARY\s+KEY\s*\(([^)]+)\)|^PRIMARY\s+KEY\s*\(([^)]+)\)/i
  )

  if (primaryMatch) {
    const columns = (primaryMatch[3] || primaryMatch[4])
      .split(',')
      .map((column) => column.trim().replace(/^"|"$/g, ''))

    return {
      type: 'primary',
      columns,
    }
  }

  const uniqueMatch = definition.match(
    /^(?:CONSTRAINT\s+(?:"([^"]+)"|([a-zA-Z_][\w$]*))\s+)?UNIQUE\s*\(([^)]+)\)/i
  )

  if (uniqueMatch) {
    const columns = uniqueMatch[3]
      .split(',')
      .map((column) => column.trim().replace(/^"|"$/g, ''))

    return {
      type: 'unique',
      columns,
    }
  }

  
  const foreignMatch = definition.match(
    /^(?:CONSTRAINT\s+(?:"([^"]+)"|([a-zA-Z_][\w$]*))\s+)?FOREIGN\s+KEY\s*\(([^)]+)\)\s+REFERENCES\s+(?:(?:"[^"]+"|[a-zA-Z_][\w$]*)\s*\.\s*)?("[^"]+"|[a-zA-Z_][\w$]*)\s*\(([^)]+)\)/i
  )

  if (foreignMatch) {
    return {
      type: 'foreign',
      columns: foreignMatch[3]
        .split(',')
        .map((column) => column.trim().replace(/^"|"$/g, '')),
      referencedTable: foreignMatch[4]
        .replace(/^"|"$/g, ''),
      referencedColumns: foreignMatch[5]
        .split(',')
        .map((column) => column.trim().replace(/^"|"$/g, '')),
    }
  }


  return null
}


function convertTableToDSL(statement) {
  const definitions = splitSQLDefinitions(statement.body)

  const columns = []
  const constraints = []

  for (const definition of definitions) {
    const constraint = parseSQLConstraint(definition)

    if (constraint) {
      constraints.push(constraint)
      continue
    }

    
const inlineForeignMatch = definition.match(
  /^\s*(?:"([^"]+)"|([a-zA-Z_][\w$]*))\s+[\s\S]*?\bREFERENCES\s+(?:(?:"[^"]+"|[a-zA-Z_][\w$]*)\s*\.\s*)?("[^"]+"|[a-zA-Z_][\w$]*)\s*\(\s*("[^"]+"|[a-zA-Z_][\w$]*)\s*\)/i
)

if (inlineForeignMatch) {
  constraints.push({
    type: 'foreign',
    columns: [
      (inlineForeignMatch[1] || inlineForeignMatch[2]),
    ],
    referencedTable: inlineForeignMatch[3].replace(/^"|"$/g, ''),
    referencedColumns: [
      inlineForeignMatch[4].replace(/^"|"$/g, ''),
    ],
  })
}

const column = parseSQLColumn(definition)

if (column) {
  columns.push(column)
}

    
  }

  for (const constraint of constraints) {
    for (const columnName of constraint.columns) {
      const column = columns.find(
        (item) => item.name === columnName
      )

      if (!column) continue

      if (constraint.type === 'primary') {
        if (!column.metadata.includes('pk')) {
          column.metadata.push('pk')
        }
      }

      if (
  constraint.type === 'unique' &&
  constraint.columns.length === 1
) {
  if (!column.metadata.includes('unique')) {
    column.metadata.push('unique')
  }
}
    }
  }

  const columnLines = columns.map((column) => {
    const metadata = column.metadata.length
      ? ` [${column.metadata.join(', ')}]`
      : ''

    return `  ${column.name} ${column.type}${metadata}`
  })

  const primaryKeyColumns = constraints
  .filter((constraint) => constraint.type === 'primary')
  .flatMap((constraint) => constraint.columns)

const isSingleColumnPrimaryKey =
  primaryKeyColumns.length === 1

const relationships = constraints
  .filter((constraint) => constraint.type === 'foreign')
  .flatMap((constraint) => {
    if (
      constraint.columns.length !==
      constraint.referencedColumns.length
    ) {
      throw new Error(
        `Foreign key column count mismatch in table "${statement.tableName}"`
      )
    }

    return constraint.columns.map((column, index) => {
      const referencedColumn =
        constraint.referencedColumns[index]

      const sourceColumn = columns.find(
        (item) => item.name === column
      )

      const isUnique =
        sourceColumn?.metadata.includes('unique') ||
        (
          sourceColumn?.metadata.includes('pk') &&
          isSingleColumnPrimaryKey
        )

      const operator = isUnique ? '-' : '<'

      return `${constraint.referencedTable}.${referencedColumn} ${operator} ${statement.tableName}.${column}`
    })
  })

  return {
    dsl: [
      `${statement.tableName} [icon: database, color: #3b82f6] {`,
      ...columnLines,
      '}',
    ].join('\n'),
    relationships,
  }
}

function extractAlterTableRelationships(sql) {
  const relationships = []

  const statements = extractCreateTableStatements(sql)

  const pattern =
    /ALTER\s+TABLE\s+(?:ONLY\s+)?(?:(?:"[^"]+"|[a-zA-Z_][\w$]*)\s*\.\s*)?("[^"]+"|[a-zA-Z_][\w$]*)\s+ADD\s+(?:CONSTRAINT\s+(?:"[^"]+"|[a-zA-Z_][\w$]*)\s+)?FOREIGN\s+KEY\s*\(([^)]+)\)\s+REFERENCES\s+(?:(?:"[^"]+"|[a-zA-Z_][\w$]*)\s*\.\s*)?("[^"]+"|[a-zA-Z_][\w$]*)\s*\(([^)]+)\)/gi

  const cleanIdentifier = (value) =>
    value.trim().replace(/^"|"$/g, '').replace(/""/g, '"')

function isUniqueColumn(tableName, columnName) {
  const statement = statements.find(
    item => item.tableName === tableName
  )

  if (!statement) return false

  const definitions = splitSQLDefinitions(statement.body)

  for (const definition of definitions) {
    const column = parseSQLColumn(definition)

    if (
      column?.name === columnName &&
      column.metadata.includes('unique')
    ) {
      return true
    }

    const constraint = parseSQLConstraint(definition)

    if (
      constraint &&
      constraint.type === 'unique' &&
      constraint.columns.length === 1 &&
      constraint.columns[0] === columnName
    ) {
      return true
    }

    if (
      constraint &&
      constraint.type === 'primary' &&
      constraint.columns.length === 1 &&
      constraint.columns[0] === columnName
    ) {
      return true
    }
  }

  return false
}
  let match

  while ((match = pattern.exec(sql)) !== null) {
    const sourceTable = cleanIdentifier(match[1])

    const sourceColumns = match[2]
      .split(',')
      .map(cleanIdentifier)

    const referencedTable = cleanIdentifier(match[3])

    const referencedColumns = match[4]
      .split(',')
      .map(cleanIdentifier)

    if (sourceColumns.length !== referencedColumns.length) {
      throw new Error(
        `Foreign key column count mismatch in table "${sourceTable}"`
      )
    }

    sourceColumns.forEach((column, index) => {
      const referencedColumn = referencedColumns[index]

      const operator = isUniqueColumn(
        sourceTable,
        column
      )
        ? '-'
        : '<'

      relationships.push(
        `${referencedTable}.${referencedColumn} ${operator} ${sourceTable}.${column}`
      )
    })
  }

  return relationships
}



export function convertSQLToDSL(sql) {
  if (!sql || !sql.trim()) {
    throw new Error('SQL input is empty')
  }

  const statements = extractCreateTableStatements(sql)

  if (statements.length === 0) {
    throw new Error('No CREATE TABLE statements found')
  }

  const convertedTables = statements.map(convertTableToDSL)

  const tableDefinitions = convertedTables.map(
    (item) => item.dsl
  )

  // Relationships declared inside CREATE TABLE
  const createTableRelationships = convertedTables.flatMap(
    (item) => item.relationships
  )

  // Relationships declared using ALTER TABLE
  const alterTableRelationships =
    extractAlterTableRelationships(sql)

  // Remove duplicate relationships
  const relationships = [
    ...new Set([
      ...createTableRelationships,
      ...alterTableRelationships,
    ]),
  ]

  return [
    ...tableDefinitions,
    ...relationships,
  ].join('\n\n')
}