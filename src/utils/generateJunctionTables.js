
function singularizeTableName(name) {
  if (name.endsWith('ies') && name.length > 3) {
    return `${name.slice(0, -3)}y`
  }

  if (/(ches|shes|xes|zes|sses)$/.test(name)) {
    return name.slice(0, -2)
  }

  if (name.endsWith('s') && !name.endsWith('ss')) {
    return name.slice(0, -1)
  }

  return name
}

export function generateJunctionTables(
  relationships,
  tables
) {
  return relationships
    .filter((relationship) => relationship.operator === '<>')
    .map((relationship) => {
      const {
        sourceTable,
        sourceColumn,
        targetTable,
        targetColumn,
        id,
      } = relationship

      const source = tables.find(
        (table) => table.name === sourceTable
      )

      const target = tables.find(
        (table) => table.name === targetTable
      )

      if (!source || !target) return null

      const sourceCol = source.columns.find(
        (column) => column.name === sourceColumn
      )

      const targetCol = target.columns.find(
        (column) => column.name === targetColumn
      )

      if (!sourceCol || !targetCol) return null

      const sourceForeignColumn =
        `${singularizeTableName(sourceTable)}_${sourceColumn}`

      const targetForeignColumn =
        `${singularizeTableName(targetTable)}_${targetColumn}`

      return {
        id: `junction-${id}`,
        name: `${sourceTable}_${targetTable}`,
        icon: 'table',
        color: '#16a34a',
        isJunctionTable: true,
        columns: [
          {
            id: `junction-${id}-${sourceForeignColumn}`,
            name: sourceForeignColumn,
            type: sourceCol.type,
            pk: true,
            unique: false,
            notNull: true,
            autoIncrement: false,
            ref: `${sourceTable}.${sourceColumn}`,
          },
          {
            id: `junction-${id}-${targetForeignColumn}`,
            name: targetForeignColumn,
            type: targetCol.type,
            pk: true,
            unique: false,
            notNull: true,
            autoIncrement: false,
            ref: `${targetTable}.${targetColumn}`,
          },
        ],
        relationships: [
          {
            id: `junction-edge-${id}-source`,
            sourceTable: sourceTable,
            sourceColumnId: sourceCol.id,
            targetTable: `junction-${id}`,
            targetColumnId: `junction-${id}-${sourceForeignColumn}`,
            cardinality: 'one-to-many',
          },
          {
            id: `junction-edge-${id}-target`,
            sourceTable: targetTable,
            sourceColumnId: targetCol.id,
            targetTable: `junction-${id}`,
            targetColumnId: `junction-${id}-${targetForeignColumn}`,
            cardinality: 'one-to-many',
          },
        ],
      }
    })
    .filter(Boolean)
}
