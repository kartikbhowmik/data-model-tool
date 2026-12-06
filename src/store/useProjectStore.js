
import { create } from 'zustand'
import { persist, createJSONStorage } from 'zustand/middleware'

const ecommerceCode = `Table users [icon: user, color: #3b82f6] {
  id uuid [pk]
  name varchar
  email varchar [unique]
  created_at timestamp
}

Table products [icon: box, color: #8b5cf6] {
  id uuid [pk]
  name varchar
  price decimal
  stock int
}

Table orders [icon: shopping-cart, color: #10b981] {
  id uuid [pk]
  user_id uuid [ref: > users.id]
  total decimal
  created_at timestamp
}`

const saasCode = `Table tenants [icon: building, color: #3b82f6] {
  id uuid [pk]
  name varchar
  domain varchar [unique]
}

Table users [icon: users, color: #8b5cf6] {
  id uuid [pk]
  tenant_id uuid [ref: > tenants.id]
  email varchar [unique]
}

Table subscriptions [icon: credit-card, color: #10b981] {
  id uuid [pk]
  tenant_id uuid [ref: > tenants.id]
  plan varchar
  status varchar
}`

const createProjectObject = (name, dslCode = '') => ({
  id: crypto.randomUUID(),
  name,
  updatedAt: new Date().toISOString(),
  dslCode,
  markdownDoc: '',
  nodePositions: {},
  viewport: {
    x: 0,
    y: 0,
    zoom: 1,
  },
})

const initialProjects = () => {
  const ecommerce = createProjectObject(
    'E-Commerce Schema',
    ecommerceCode
  )

  const saas = createProjectObject(
    'SaaS Multi-Tenant DB',
    saasCode
  )

  return [ecommerce, saas]
}

const seedProjects = initialProjects()

export const useProjectStore = create(
  persist(
    (set, get) => ({
      projects: seedProjects,
      activeProjectId: seedProjects[0].id,

      // Get active project
      getActiveProject: () => {
        const { projects, activeProjectId } = get()

        return (
          projects.find(
            (project) => project.id === activeProjectId
          ) || projects[0] || null
        )
      },

      // Create project
      createProject: (name = 'Untitled Project') => {
        const project = createProjectObject(name)

        set((state) => ({
          projects: [...state.projects, project],
          activeProjectId: project.id,
        }))

        return project.id
      },

      // Switch project
      setActiveProject: (id) => {
        set({ activeProjectId: id })
      },

      // Rename project
      renameProject: (id, name) => {
        const cleanName = name.trim()

        if (!cleanName) return

        set((state) => ({
          projects: state.projects.map((project) =>
            project.id === id
              ? {
                  ...project,
                  name: cleanName,
                  updatedAt: new Date().toISOString(),
                }
              : project
          ),
        }))
      },

      // Duplicate project
      duplicateProject: (id) => {
        const original = get().projects.find(
          (project) => project.id === id
        )

        if (!original) return

        const duplicate = {
          ...original,
          id: crypto.randomUUID(),
          name: `${original.name} (Copy)`,
          updatedAt: new Date().toISOString(),
          nodePositions: { ...original.nodePositions },
          viewport: { ...original.viewport },
        }

        set((state) => ({
          projects: [...state.projects, duplicate],
          activeProjectId: duplicate.id,
        }))

        return duplicate.id
      },

      // Delete project
      deleteProject: (id) => {
        const { projects, activeProjectId } = get()

        if (projects.length <= 1) return

        const remaining = projects.filter(
          (project) => project.id !== id
        )

        set({
          projects: remaining,
          activeProjectId:
            activeProjectId === id
              ? remaining[0].id
              : activeProjectId,
        })
      },

      // Update project data
      updateProject: (id, updates) => {
        set((state) => ({
          projects: state.projects.map((project) =>
            project.id === id
              ? {
                  ...project,
                  ...updates,
                  updatedAt: new Date().toISOString(),
                }
              : project
          ),
        }))
      },

      // Update DSL code
      updateDslCode: (id, dslCode) => {
        get().updateProject(id, { dslCode })
      },

      // Update documentation
      updateMarkdownDoc: (id, markdownDoc) => {
        get().updateProject(id, { markdownDoc })
      },

      // Update node positions
      updateNodePositions: (id, nodePositions) => {
        get().updateProject(id, { nodePositions })
      },

      // Update canvas viewport
      updateViewport: (id, viewport) => {
        get().updateProject(id, { viewport })
      },
    }),

    {
      name: 'data-modeler-workspace',
      storage: createJSONStorage(() => localStorage),

      partialize: (state) => ({
        projects: state.projects,
        activeProjectId: state.activeProjectId,
      }),

      version: 1,
    }
  )
)
