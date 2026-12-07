
import { StreamLanguage } from '@codemirror/language'

const dataTypes = new Set([
  'int',
  'integer',
  'tinyint',
  'smallint',
  'bigint',
  'decimal',
  'numeric',
  'float',
  'double',
  'real',
  'varchar',
  'char',
  'text',
  'tinytext',
  'mediumtext',
  'longtext',
  'boolean',
  'bool',
  'date',
  'datetime',
  'timestamp',
  'time',
  'year',
  'json',
  'binary',
  'varbinary',
  'blob',
  'enum',
  'set',
  'uuid',
])

const columnOptions = new Set([
  'pk',
  'primary',
  'unique',
  'increment',
  'auto_increment',
  'unsigned',
  'index',
  'not null',
  'not_null',
  'default',
  'comment',
])

const tableMetadata = new Set([
  'icon',
  'color',
])

const keywords = new Set([
  'true',
  'false',
  'null',
])

const dslLanguage = {
 /* startState() {
    return {
      inTable: false,
      inMetadata: false,
    }
  },*/

  startState() {
  return {
    inTable: false,
    inMetadata: false,
    afterDot: false,
  }
},

  token(stream, state) {
    if (stream.eatSpace()) return null

    if (stream.match('//')) {
      stream.skipToEnd()
      return 'comment'
    }

    if (stream.match(/"(?:[^"\\]|\\.)*"/)) {
      return 'string'
    }

    if (stream.match(/'(?:[^'\\]|\\.)*'/)) {
      return 'string'
    }

    if (stream.match(/[{}[\](),]/)) {
      const char = stream.current()

      if (char === '{') state.inTable = true
      if (char === '}') state.inTable = false

      if (char === '[') state.inMetadata = true
      if (char === ']') state.inMetadata = false

      return 'bracket'
    }

    if (stream.match(/<>|[<>-]/)) {
      return 'operator'
    }

    if (stream.match(/:/)) {
      return 'punctuation'
    }

    if (stream.match(/\b\d+(?:\.\d+)?\b/)) {
      return 'number'
    }

   // if (stream.match(/[a-zA-Z_][\w]*/)) {
      /*const word = stream.current()
      const lower = word.toLowerCase()

      if (state.inMetadata) {
        if (tableMetadata.has(lower)) return 'propertyName'
        if (columnOptions.has(lower)) return 'keyword'
        if (keywords.has(lower)) return 'atom'
      }

      if (dataTypes.has(lower)) return 'typeName'

      if (lower === 'not' || lower === 'null') return 'keyword'

      return state.inTable ? 'variableName' : 'def'
    } */

    if (stream.match(/[a-zA-Z_][\w]*/)) {
  const word = stream.current()
  const lower = word.toLowerCase()

  if (state.afterDot) {
    state.afterDot = false
    return 'propertyName'
  }

  if (state.inMetadata) {
    if (tableMetadata.has(lower)) return 'propertyName'
    if (columnOptions.has(lower)) return 'keyword'
    if (keywords.has(lower)) return 'atom'
  }

  if (dataTypes.has(lower)) return 'typeName'
  if (lower === 'not' || lower === 'null') return 'keyword'

  return state.inTable ? 'variableName' : 'def'
}

    if (stream.match('.')) {
  state.afterDot = true
  return 'punctuation'
}

    stream.next()
    return null
  },
}

export const dslLanguageExtension = StreamLanguage.define(dslLanguage)
