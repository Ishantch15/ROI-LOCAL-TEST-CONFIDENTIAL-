const API_BASE_URL = import.meta.env.VITE_BACKEND_BASE_URL

// Helper function for API calls with credentials
const apiCall = async (endpoint, options = {}) => {
     const response = await fetch(`${API_BASE_URL}${endpoint}`, {
          ...options,
          credentials: 'include', // Include cookies for authentication
          headers: {
               'Content-Type': 'application/json',
               ...options.headers
          }
     })

     const data = await response.json()

     if (!response.ok) {
          throw new Error(data.message || 'An error occurred')
     }

     return data
}

// Document APIs
export const documentApi = {
     // Get all documents for a project
     getAllDocuments: async (projectId, queryParams = '') => {
          return await apiCall(`/api/v1/projects/${projectId}/documents${queryParams}`, {
               method: 'GET'
          })
     },

     // Get a single document by ID
     getDocumentById: async (projectId, documentId) => {
          return await apiCall(`/api/v1/projects/${projectId}/documents/${documentId}`, {
               method: 'GET'
          })
     },

     // Create a new document
     createDocument: async (projectId, title, content, documentTypeId, isAiGenerated = false, source = 'manual') => {
          return await apiCall(`/api/v1/projects/${projectId}/documents`, {
               method: 'POST',
               body: JSON.stringify({ title, content, documentTypeId, isAiGenerated, source })
          })
     },

     // Update a document
     updateDocument: async (projectId, documentId, title, content, documentTypeId) => {
          const payload = { title, content }
          if (documentTypeId !== undefined) {
               payload.documentTypeId = documentTypeId
          }
          return await apiCall(`/api/v1/projects/${projectId}/documents/${documentId}`, {
               method: 'PUT',
               body: JSON.stringify(payload)
          })
     },

     // Delete a document
     deleteDocument: async (projectId, documentId) => {
          return await apiCall(`/api/v1/projects/${projectId}/documents/${documentId}`, {
               method: 'DELETE'
          })
     },

     // Share a document
     shareDocument: async (projectId, documentId) => {
          return await apiCall(`/api/v1/projects/${projectId}/documents/${documentId}/share`, {
               method: 'POST'
          })
     },

     // Finalize a document
     finalizeDocument: async (projectId, documentId) => {
          return await apiCall(`/api/v1/projects/${projectId}/documents/${documentId}/finalize`, {
               method: 'POST'
          })
     },
     // Upload a document
     uploadDocument: async (projectId, documentId) => {
          return await apiCall(`/api/v1/projects/${projectId}/documents/${documentId}/upload`, {
               method: 'POST'
          })
     },

     // Get document types
     getDocumentTypes: async () => {
          return await apiCall(`/api/v1/documents/types`, {
               method: 'GET'
          })
     }
}

// Comment APIs
export const commentApi = {
     // Get all comments for a document
     getAllComments: async (projectId, documentId) => {
          return await apiCall(`/api/v1/projects/${projectId}/documents/${documentId}/comments`, {
               method: 'GET'
          })
     },

     // Create a comment
     createComment: async (projectId, documentId, text, selectedText, mentions) => {
          return await apiCall(`/api/v1/projects/${projectId}/documents/${documentId}/comments`, {
               method: 'POST',
               body: JSON.stringify({ text, selectedText, mentions })
          })
     },

     // Resolve/unresolve a comment
     resolveComment: async (projectId, documentId, commentId) => {
          return await apiCall(`/api/v1/projects/${projectId}/documents/${documentId}/comments/${commentId}/resolve`, {
               method: 'PATCH'
          })
     }
}

// User APIs
export const userApi = {
     // Get associate users for a project
     getAssociateUsers: async (projectId) => {
          return await apiCall(`/api/v1/projects/${projectId}/associate-user`, {
               method: 'GET'
          })
     }
}
