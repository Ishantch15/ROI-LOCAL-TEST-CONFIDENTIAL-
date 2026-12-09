// src/routes/PublicRoute.jsx
import { useAuth } from '@/context/AuthContext'
import { PriceProvider } from '@/context/PriceContext'
import { Navigate } from 'react-router-dom'

export const PublicRoute = ({ children }) => {
     const { user, loading } = useAuth()

     if (loading) {
          return <div className="flex h-screen items-center justify-center">Loading...</div>
     }

     // If user is authenticated, redirect them to their appropriate dashboard
     if (user) {
          const roleBasedRedirects = {
               user: '/dashboard',
               admin: '/admin/dashboard',
               manager: '/admin/dashboard',
               'team-lead': '/admin/dashboard',
               executive: '/admin/dashboard'
          }

          const redirectPath = roleBasedRedirects[user.role] || '/dashboard'

          return (
               <Navigate
                    to={redirectPath}
                    replace
               />
          )
     }

     // If user is not authenticated, show the auth page
     return <PriceProvider>{children}</PriceProvider>
}
