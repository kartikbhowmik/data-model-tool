
import { EditorView } from '@codemirror/view'
import { HighlightStyle, syntaxHighlighting } from '@codemirror/language'
import { tags } from '@lezer/highlight'

const editorTheme = EditorView.theme(
  {
    '&': {
  height: '100%',
  minHeight: '0',
  display: 'flex',
  flexDirection: 'column',
  backgroundColor: '#0b1120',
  color: '#cbd5e1',
  fontSize: '13px',
},

'.cm-scroller': {
  flex: '1',
  minHeight: '0',
  overflow: 'auto',
  fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace',
  lineHeight: '1.8',
},

    '.cm-content': {
      padding: '16px 0',
      caretColor: '#60a5fa',
    },

    '.cm-line': {
      padding: '0 16px',
    },

    '.cm-gutters': {
      backgroundColor: '#0b1120',
      color: '#475569',
      border: 'none',
    },

    '.cm-activeLine': {
      backgroundColor: '#1e293b55',
    },

    '.cm-activeLineGutter': {
      backgroundColor: '#1e293b',
      color: '#94a3b8',
    },

    '&.cm-focused': {
      outline: 'none',
    },

    '.cm-selectionBackground': {
      backgroundColor: '#2563eb55 !important',
    },

    '.cm-cursor': {
      borderLeftColor: '#60a5fa',
    },

    '.cm-tooltip': {
      backgroundColor: '#1e293b',
      border: '1px solid #334155',
      color: '#e2e8f0',
    },

    '.cm-tooltip-autocomplete ul li[aria-selected]': {
      backgroundColor: '#334155',
      color: '#ffffff',
    },
  },
  { dark: true }
)

const editorHighlightStyle = HighlightStyle.define([
  { tag: tags.definition, color: '#60a5fa', fontWeight: '600' },
  { tag: tags.variableName, color: '#e2e8f0' },
  { tag: tags.typeName, color: '#c084fc' },
  { tag: tags.propertyName, color: '#38bdf8' },
  { tag: tags.keyword, color: '#fbbf24' },
  { tag: tags.operator, color: '#f472b6', fontWeight: 'bold' },
  { tag: tags.string, color: '#86efac' },
  { tag: tags.number, color: '#fb923c' },
  { tag: tags.comment, color: '#64748b', fontStyle: 'italic' },
  { tag: tags.bracket, color: '#94a3b8' },
  { tag: tags.atom, color: '#fda4af' },
])

export const dslTheme = [
  editorTheme,
  syntaxHighlighting(editorHighlightStyle),
]
