/* eslint-disable react-refresh/only-export-components */
import { createContext, useContext, useState, useEffect, useMemo, useCallback } from 'react'
import axios from 'axios'
import { useNavigate } from 'react-router-dom'

const AuthContext = createContext(null)

const api = axios.create({
     baseURL: import.meta.env.VITE_BACKEND_BASE_URL,
     withCredentials: true
})

let isRefreshing = false
let failedQueue = []

const processQueue = (error, token = null) => {
     failedQueue.forEach(({ resolve, reject }) => {
          if (error) {
               reject(error)
          } else {
               resolve(token)
          }
     })

     failedQueue = []
}

const hasTokens = () => {
     try {
          const userData = localStorage.getItem('user')
          return userData && userData !== 'undefined'
     } catch {
          return false
     }
}

const getUserFromStorage = () => {
     try {
          const userData = localStorage.getItem('user')
          return userData && userData !== 'undefined' ? JSON.parse(userData) : null
     } catch (error) {
          throw new Error(error)
     }
}

const setUserInStorage = (userData) => {
     try {
          if (userData) {
               localStorage.setItem('user', JSON.stringify(userData))
          } else {
               localStorage.removeItem('user')
          }
     } catch (error) {
          throw new Error(error)
     }
}

export const AuthProvider = ({ children }) => {
     const [user, setUser] = useState(getUserFromStorage())
     const [loading, setLoading] = useState(true)
     const [error, setError] = useState(null)
     const [success, setSuccess] = useState(null)
     const navigate = useNavigate()

     const clearError = useCallback(() => setError(null), [])
     const clearSuccess = useCallback(() => setSuccess(null), [])

     const forceLogout = useCallback(() => {
          setUserInStorage(null)
          setUser(null)
          setError('Session expired. Please log in again.')
          navigate('/')
     }, [navigate])

     useEffect(() => {
          const interceptor = api.interceptors.response.use(
               (response) => response,
               async (error) => {
                    const originalRequest = error.config

                    if (error.response?.status === 401 && !originalRequest._retry) {
                         originalRequest._retry = true

                         if (originalRequest.skipAuthQueue) {
                              return Promise.reject(error)
                         }

                         if (!user && !hasTokens()) {
                              return Promise.reject(error)
                         }

                         if (isRefreshing) {
                              return new Promise((resolve, reject) => {
                                   failedQueue.push({ resolve, reject })
                              })
                                   .then(() => {
                                        return api(originalRequest)
                                   })
                                   .catch((err) => {
                                        return Promise.reject(err)
                                   })
                         }

                         isRefreshing = true

                         try {
                              await api.post(
                                   '/api/v1/refresh-token',
                                   {},
                                   {
                                        skipAuthQueue: true
                                   }
                              )

                              processQueue(null, 'success')
                              isRefreshing = false

                              return api(originalRequest)
                         } catch (refreshError) {
                              processQueue(refreshError, null)
                              isRefreshing = false

                              if (refreshError.response?.status === 401) {
                                   forceLogout()
                              }

                              return Promise.reject(refreshError)
                         }
                    }

                    return Promise.reject(error)
               }
          )

          return () => {
               api.interceptors.response.eject(interceptor)
          }
     }, [forceLogout, user])

     const checkAuth = useCallback(async () => {
          clearError()
          clearSuccess()
          try {
               const response = await api.get('/api/v1/check-auth')
               const userData = response.data.data
               setUserInStorage(userData)
               setUser(userData)
               return userData
          } catch (error) {
               setUser(null)
               setUserInStorage(null)
               setError(error.response?.data?.message || 'Authentication check failed')
               return null
          } finally {
               setLoading(false)
          }
     }, [clearError, clearSuccess])

     const login = useCallback(
          async (email, password, preventRedirect = false) => {
               clearError()
               clearSuccess()
               try {
                    const response = await api.post('/api/v1/login', { email, password }, { skipAuthQueue: true })
                    const userData = response.data.data
                    setUserInStorage(userData)
                    setUser(userData)
                    setSuccess(response.data.message)

                    if (!preventRedirect) {
                         const roleBasedRedirects = {
                              user: '/dashboard',
                              admin: '/admin/dashboard',
                              manager: '/admin/dashboard',
                              'team-lead': '/admin/dashboard',
                              executive: '/admin/dashboard'
                         }

                         const redirectPath = roleBasedRedirects[userData.role] || '/dashboard'
                         navigate(redirectPath)
                    }

                    return { response }
               } catch (error) {
                    setError(error.response?.data?.message || 'Login failed')
                    return { error }
               }
          },
          [clearError, clearSuccess, navigate]
     )

     const logout = useCallback(async () => {
          clearError()
          clearSuccess()
          try {
               const response = await api.delete('/api/v1/logout', {
                    skipAuthQueue: true
               })
               setUserInStorage(null)
               setUser(null)
               setSuccess(response.data.message)
               navigate('/')
          } catch (error) {
               setError(error.response?.data?.message || 'Logout failed')
               setUserInStorage(null)
               setUser(null)
               navigate('/')
          }
     }, [clearError, clearSuccess, navigate])

     const signup = useCallback(
          async (userData) => {
               clearError()
               clearSuccess()
               try {
                    const response = await api.post('/api/v1/signup', userData, { skipAuthQueue: true })
                    setSuccess(response.data.message)
                    return response.data
               } catch (error) {
                    setError(error.response?.data?.message || 'Signup failed')
                    return error
               }
          },
          [clearError, clearSuccess]
     )

     const verifyOTP = useCallback(
          async (email, otp) => {
               clearError()
               clearSuccess()
               try {
                    const response = await api.post('/api/v1/verify-otp', { email, otp }, { skipAuthQueue: true })
                    const userData = response.data.data
                    setUserInStorage(userData)
                    setUser(userData)
                    setSuccess(response.data.message)

                    return {
                         success: true,
                         userData,
                         message: response.data.message
                    }
               } catch (error) {
                    setError(error.response?.data?.message || 'OTP verification failed')
                    return {
                         success: false,
                         error: error.response?.data?.message || 'OTP verification failed'
                    }
               }
          },
          [clearError, clearSuccess]
     )

     const updateProfile = useCallback(
          async (profileData) => {
               clearError()
               clearSuccess()
               try {
                    const response = await api.put('/api/v1/update-profile', profileData)
                    const updatedUserData = response.data.data
                    setUserInStorage(updatedUserData)
                    setUser(updatedUserData)
                    setSuccess(response.data.message || 'Profile updated successfully')
                    return response.data
               } catch (error) {
                    setError(error.response?.data?.message || 'Failed to update profile')
                    return error
               }
          },
          [clearError, clearSuccess]
     )

     const changePassword = useCallback(
          async (passwordData) => {
               clearError()
               clearSuccess()
               try {
                    const response = await api.put('/api/v1/change-password', passwordData)
                    setSuccess(response.data.message || 'Password changed successfully')
                    return response.data
               } catch (error) {
                    setError(error.response?.data?.message || 'Failed to change password')
                    return error
               }
          },
          [clearError, clearSuccess]
     )

     const forgotPassword = useCallback(
          async (email) => {
               clearError()
               clearSuccess()
               try {
                    const response = await api.post('/api/v1/forgot-password', { email }, { skipAuthQueue: true })
                    setSuccess(response.data.message || 'Password reset instructions sent')
                    return response.data
               } catch (error) {
                    setError(error.response?.data?.message || 'Failed to process forgot password request')
                    return error
               }
          },
          [clearError, clearSuccess]
     )

     const resetPassword = useCallback(
          async (token, newPassword) => {
               clearError()
               clearSuccess()
               try {
                    const response = await api.post(
                         '/api/v1/reset-password',
                         {
                              token,
                              password: newPassword
                         },
                         { skipAuthQueue: true }
                    )
                    setSuccess(response.data.message || 'Password has been reset successfully')
                    return response.data
               } catch (error) {
                    setError(error.response?.data?.message || 'Failed to reset password')
                    return error
               }
          },
          [clearError, clearSuccess]
     )

     const hasPermission = useCallback(
          (requiredPermission) => {
               if (!user) return false

               const rolePermissions = {
                    admin: ['all', 'manage_users', 'manage_billing', 'manage_services', 'manage_projects', 'view_reports'],
                    manager: ['manage_teams', 'manage_projects', 'view_reports', 'manage_resources'],
                    'team-lead': [
                         'manage_team_members',
                         'canUpdateActivities',
                         'assign_tasks',
                         'manage_projects',
                         'view_team_reports',
                         'manage_schedule'
                    ],
                    executive: ['view_overview', 'view_analytics', 'view_operations', 'strategic_planning'],
                    user: ['view_dashboard', 'update_profile']
               }

               const userPermissions = rolePermissions[user.role] || []

               if (user.role === 'admin') return true

               return userPermissions.includes(requiredPermission)
          },
          [user]
     )

     useEffect(() => {
          checkAuth()
     }, [checkAuth])

     const inviteUser = useCallback(
          async (email, role) => {
               clearError()
               clearSuccess()
               try {
                    const allowedRolesToInvite = {
                         admin: ['admin', 'manager', 'team-lead', 'executive'],
                         manager: ['team-lead', 'executive'],
                         'team-lead': ['executive'],
                         executive: []
                    }

                    const canInvite = user && allowedRolesToInvite[user.role]?.includes(role)

                    if (!canInvite) {
                         setError(`You don't have permission to invite users with the ${role} role`)
                         return { error: new Error(`Permission denied: Cannot invite ${role}`) }
                    }

                    const response = await api.post('/api/v1/admin/invite', { email, role })
                    setSuccess(response.data.message || 'Invitation sent successfully')
                    return response.data
               } catch (error) {
                    setError(error.response?.data?.message || 'Failed to send invitation')
                    return { error }
               }
          },
          [user, clearError, clearSuccess]
     )

     // NEW: Update user function for admin
     const updateUser = useCallback(
          async (userId, userData) => {
               clearError()
               clearSuccess()
               try {
                    const response = await api.put(`/api/v1/admin/users/${userId}`, userData)
                    setSuccess(response.data.message || 'User updated successfully')
                    return response.data
               } catch (error) {
                    setError(error.response?.data?.message || 'Failed to update user')
                    throw error
               }
          },
          [clearError, clearSuccess]
     )

     // NEW: Delete user function for admin
     const deleteUser = useCallback(
          async (userId) => {
               clearError()
               clearSuccess()
               try {
                    const response = await api.delete(`/api/v1/admin/users/${userId}`)
                    setSuccess(response.data.message || 'User deleted successfully')
                    return response.data
               } catch (error) {
                    setError(error.response?.data?.message || 'Failed to delete user')
                    throw error
               }
          },
          [clearError, clearSuccess]
     )

     // NEW: Delete project function for admin
     const deleteProject = useCallback(
          async (projectId) => {
               clearError()
               clearSuccess()
               try {
                    const response = await api.delete(`/api/v1/admin/projects/${projectId}`)
                    setSuccess(response.data.message || 'Project deleted successfully')
                    return response.data
               } catch (error) {
                    setError(error.response?.data?.message || 'Failed to delete project')
                    throw error
               }
          },
          [clearError, clearSuccess]
     )

     const value = useMemo(
          () => ({
               api,
               user,
               login,
               logout,
               checkAuth,
               loading,
               signup,
               verifyOTP,
               updateProfile,
               changePassword,
               forgotPassword,
               resetPassword,
               inviteUser,
               updateUser,
               deleteUser,
               deleteProject,
               hasPermission,
               error,
               success,
               clearError,
               clearSuccess
          }),
          [
               user,
               login,
               logout,
               checkAuth,
               loading,
               signup,
               verifyOTP,
               updateProfile,
               changePassword,
               forgotPassword,
               resetPassword,
               inviteUser,
               updateUser,
               deleteUser,
               deleteProject,
               hasPermission,
               error,
               success,
               clearError,
               clearSuccess
          ]
     )

     return <AuthContext.Provider value={value}>{!loading && children}</AuthContext.Provider>
}

export const useAuth = () => {
     const context = useContext(AuthContext)
     if (!context) {
          throw new Error('useAuth must be used within an AuthProvider')
     }
     return context
}
