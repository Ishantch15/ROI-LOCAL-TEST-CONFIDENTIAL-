// src/layouts/PublicLayout.jsx
// import Navbar from '@/components/Navbar'
import { Outlet } from 'react-router-dom'

function PublicLayout() {
     return (
          <div className="min-h-screen">
               {/* <Navbar /> */}
               <main className=" min-w-screen mx-auto">
                    <Outlet />
               </main>
          </div>
     )
}

export default PublicLayout
