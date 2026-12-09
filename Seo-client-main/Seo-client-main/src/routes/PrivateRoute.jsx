// src/routes/PrivateRoute.jsx
import { useAuth } from '@/context/AuthContext'
import { Navigate, useLocation } from 'react-router-dom'

export const PrivateRoute = ({ children, allowedRoles = [] }) => {
     const { user, loading } = useAuth()
     const location = useLocation()

     if (loading) {
          return <div className="flex h-screen items-center justify-center">Loading...</div>
     }

     // Redirect to login if not authenticated
     if (!user) {
          return (
               <Navigate
                    to="/auth/login"
                    state={{ from: location }}
                    replace
               />
          )
     }

     // If there are allowed roles specified and the user's role is not included
     if (allowedRoles.length > 0 && !allowedRoles.includes(user.role)) {
          // Define role-based redirects
          const roleBasedRedirects = {
               user: '/dashboard',
               admin: '/admin/dashboard',
               manager: '/admin/dashboard',
               'team-lead': '/admin/dashboard',
               executive: '/admin/dashboard'
          }

          // Get the appropriate redirect path based on user role or default to dashboard
          const redirectPath = roleBasedRedirects[user.role] || '/dashboard'

          return (
               <Navigate
                    to={redirectPath}
                    replace
               />
          )
     }

     return children
}
