// src/layouts/AuthLayout.jsx
import { useAuth } from '@/context/AuthContext'
import { Outlet, Navigate } from 'react-router-dom'

function AuthLayout() {
     const { user, loading } = useAuth()

     if (loading) {
          return <div className="flex h-screen items-center justify-center">Loading...</div>
     }

     // Redirect if user is already logged in
     if (user) {
          return (
               <Navigate
                    to={user.role === 'admin' ? '/admin/dashboard' : '/dashboard'}
                    replace
               />
          )
     }

     return (
          <div>
               {/* <div className="w-full max-w-md space-y-8"> */}
               {/* Logo or branding can go here */}
               {/* <div className="text-center">
                    <h2 className="text-3xl font-bold tracking-tight text-gray-900">
                        Welcome back
                    </h2>
                </div> */}

               {/* Auth forms will be rendered here */}
               <Outlet />
               {/* </div> */}
          </div>
     )
}

export default AuthLayout
