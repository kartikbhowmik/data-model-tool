# React Data Modeler

**A visual database design tool for creating, editing, and exporting Entity Relationship Diagrams (ERDs).**

React Data Modeler is a browser-based database modeling application that helps developers visually design database schemas using a simple DSL (Domain Specific Language).

Design database tables, define relationships, visualize your database structure, import and export PostgreSQL schemas, and save your projects locally.

## Features

### Visual ERD Editor
- Interactive database diagram canvas.
- Automatically generated table layouts.
- Drag-and-drop table positioning.
- Automatic relationship routing around unrelated tables.
- One-to-one, one-to-many, and many-to-many relationships.
- Interactive MiniMap.
- Zoom, pan, and fit-to-view controls.
- Fullscreen canvas mode.

### DSL Editor
- Define database tables and columns using a simple DSL.
- Support for SQL-style data types.
- Primary keys, unique constraints, and nullable constraints.
- Default values and auto-increment fields.
- Relationship definitions.
- Syntax validation.
- Autocomplete and code formatting.

### Project Management
- Create, rename, duplicate, and delete projects.
- Switch between multiple projects.
- Automatic workspace persistence using LocalStorage.
- Save diagram positions and viewport state.
- Restore projects after refreshing the browser.

### Import and Export
- Export individual projects as JSON.
- Export and restore the complete workspace.
- Import JSON project and workspace files.
- Import PostgreSQL SQL schemas.
- Export PostgreSQL DDL.
- Export ERD diagrams as PNG images.

### Documentation
- Write project documentation using Markdown.
- Switch between Markdown editor and preview.
- Keep documentation associated with individual projects.

## Technology Stack

| Technology | Purpose |
|---|---|
| React | User interface |
| Vite | Development and build tooling |
| JavaScript | Application programming |
| Zustand | State management |
| React Flow (@xyflow/react) | Interactive ERD canvas |
| CodeMirror 6 | DSL code editor |
| Dagre | Automatic graph layout |
| html-to-image | PNG export |
| Lucide React | Icons |
| LocalStorage | Local workspace persistence |

## Installation

### Requirements

- Node.js
- npm
- Git

### Clone the repository

```bash
git clone https://github.com/kartikbhowmik/data-model-tool.git
cd data-model-tool
```


### Install dependencies

```bash
npm install
```

### Start development server

```bash
npm run dev
```

### Production build

```bash
npm run build
```

### Preview production build

```bash
npm run preview
```

## DSL Syntax

React Data Modeler uses a simple DSL to describe database schemas.

### Example

```text
users [icon: database, color: #3b82f6] {
  id INTEGER [not null, increment, pk]
  full_name VARCHAR(150) [not null]
  email VARCHAR(255) [unique, not null]
  created_at TIMESTAMP
}

profiles [icon: database, color: #3b82f6] {
  id INTEGER [not null, increment, pk]
  user_id INTEGER [unique, not null]
  bio TEXT
}

orders [icon: database, color: #3b82f6] {
  id INTEGER [not null, increment, pk]
  user_id INTEGER [not null]
  total DECIMAL(10,2)
}

users.id < profiles.user_id
users.id < orders.user_id
```

### Relationship Operators

| Operator | Relationship |
|---|---|
| `<` | One-to-many |
| `>` | Reverse one-to-many |
| `-` | One-to-one |
| `<>` | Many-to-many |

Many-to-many relationships are visualized using automatically generated junction tables.

## PostgreSQL Support

The application supports:

- PostgreSQL SQL import.
- CREATE TABLE statements.
- Primary keys and foreign keys.
- Unique and NOT NULL constraints.
- Default values.
- ALTER TABLE foreign key constraints.
- PostgreSQL DDL export.

## Project Storage

Projects are stored locally in the browser using LocalStorage.

**Important:** LocalStorage is browser-specific. Export your workspace JSON regularly to keep a backup of your database designs.

## Roadmap

Potential future improvements:

- [ ] Undo and redo.
- [ ] Copy and paste tables.
- [ ] Search tables.
- [ ] SVG export.
- [ ] Additional database dialects.
- [ ] More keyboard shortcuts.
- [ ] Improved diagram routing and customization.

## Project Status

**Current version:** v1.0.0

The initial release includes the core database modeling, project management, import/export, documentation, and diagram visualization features.

## License

A license has not yet been selected. All rights are reserved unless a license is added to this repository.

---

**React Data Modeler**  
Built with React and JavaScript.
