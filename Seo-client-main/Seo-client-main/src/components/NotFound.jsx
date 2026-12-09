const NotFound = () => {
     return (
          <div className="flex flex-col items-center justify-center min-h-screen bg-gray-100">
               <h1 className="text-6xl font-bold text-primary">404</h1>
               <p className="mt-4 text-2xl text-secondary">Page Not Found</p>
               <p className="mt-2 text-gray-700">The page you are looking for does not exist.</p>
               <a
                    href="/"
                    className="mt-6 px-0 py-2 bg-primary-color text-white rounded hover:bg-opacity-90">
                    Go Home
               </a>
          </div>
     )
}

export default NotFound
