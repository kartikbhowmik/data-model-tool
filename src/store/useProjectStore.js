
import { create } from 'zustand'
import { persist, createJSONStorage } from 'zustand/middleware'

const ecommerceCode = `users [icon: user, color: skyblue] {
  id int [pk, increment]
  name varchar(150) [not null]
  email varchar(255) [unique, not null]
  created_at timestamp
}

products [icon: box, color: mediumpurple] {
  id int [pk, increment]
  name varchar(200) [not null]
  price decimal(10,2) [not null]
  stock int [default: 0]
  created_at timestamp
}

orders [icon: shopping-cart, color: mediumseagreen] {
  id int [pk, increment]
  user_id int [not null]
  total decimal(10,2) [not null]
  status varchar(50) [default: pending]
  created_at timestamp
}

order_items [icon: package, color: orange] {
  id int [pk, increment]
  order_id int [not null]
  product_id int [not null]
  quantity int [not null, default: 1]
  price decimal(10,2) [not null]
}

users.id < orders.user_id
orders.id < order_items.order_id
products.id < order_items.product_id`

const saasCode = `tenants [icon: building, color: skyblue] {
  id int [pk, increment]
  name varchar(150) [not null]
  domain varchar(255) [unique, not null]
  created_at timestamp
}

users [icon: users, color: mediumpurple] {
  id int [pk, increment]
  tenant_id int [not null]
  name varchar(150) [not null]
  email varchar(255) [unique, not null]
}

subscriptions [icon: credit-card, color: mediumseagreen] {
  id int [pk, increment]
  tenant_id int [not null]
  plan varchar(100) [not null]
  status varchar(50) [default: active]
  started_at timestamp
  expires_at timestamp
}

tenants.id < users.tenant_id
tenants.id < subscriptions.tenant_id`

const defaultProjectCode = `users [icon: user, color: skyblue] {
  id int [pk, increment]
  name varchar(150) [not null]
  email varchar(255) [unique]
  created_at timestamp
}`

const createProjectObject = (
  name,
  dslCode = defaultProjectCode
) => ({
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

      // import projects 
      importProjects: (newProjects) => {
  set((state) => ({
    projects: [...state.projects, ...newProjects],
    activeProjectId: newProjects[0]?.id || state.activeProjectId,
  }))
},

      restoreWorkspace: (projects, activeProjectId) => {
  set({
    projects,
    activeProjectId,
  })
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

   /* {
      name: 'data-modeler-workspace',
      storage: createJSONStorage(() => localStorage),

      partialize: (state) => ({
        projects: state.projects,
        activeProjectId: state.activeProjectId,
      }),

      // Refresh the built-in sample schemas in existing saved workspaces.
      // Other user-created projects remain unchanged.
      merge: (persistedState, currentState) => {
        const savedProjects = Array.isArray(persistedState?.projects)
          ? persistedState.projects
          : currentState.projects

        const updatedProjects = savedProjects.map((project) => {
          if (project.name === 'E-Commerce Schema') {
            return { ...project, dslCode: ecommerceCode }
          }

          if (project.name === 'SaaS Multi-Tenant DB') {
            return { ...project, dslCode: saasCode }
          }

          return project
        })

        return {
          ...currentState,
          ...persistedState,
          projects: updatedProjects,
        }
      },

      version: 1,
    } */
    
{
  name: 'data-modeler-workspace',
  storage: createJSONStorage(() => localStorage),

  partialize: (state) => ({
    projects: state.projects,
    activeProjectId: state.activeProjectId,
  }),

  // Run once when upgrading old saved workspace data.
  migrate: (persistedState) => {
    if (!persistedState || !Array.isArray(persistedState.projects)) {
      return persistedState
    }

    return {
      ...persistedState,
      projects: persistedState.projects.map((project) => {
        // Upgrade only legacy schemas.
        // Never overwrite a project already using the new DSL.
        if (
          project.name === 'E-Commerce Schema' &&
          /^\s*Table\s+/m.test(project.dslCode || '')
        ) {
          return { ...project, dslCode: ecommerceCode }
        }

        if (
          project.name === 'SaaS Multi-Tenant DB' &&
          /^\s*Table\s+/m.test(project.dslCode || '')
        ) {
          return { ...project, dslCode: saasCode }
        }

        return project
      }),
    }
  },

  version: 2,
}

    
  )
)
