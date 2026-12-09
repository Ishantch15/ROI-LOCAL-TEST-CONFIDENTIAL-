const gradientStyle = {
     background:
          'linear-gradient(to top right, transparent, white, rgba(255, 228, 196, 0.7)), ' +
          'linear-gradient(to bottom left, transparent, white, rgba(255, 228, 196, 0.7))',
     position: 'relative',
     color: '#1f2937' // text-gray-800
}

const SEOGrowthPlan = () => {
     return (
          <div
               style={gradientStyle}
               className="flex flex-col py-20 sm:py-6 md:py-8 md:min-h-screen">
               {/* No Header here anymore - it's in the Layout */}

               {/* Main content */}
               <main className="flex-grow flex flex-col items-center justify-center px-2 sm:px-4 md:px-6 lg:px-8 py-4 sm:py-6 md:py-8 lg:py-12">
                    <div className="max-w-6xl text-center w-full">
                         <h1 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl xl:text-6xl font-bold text-indigo-950 mb-3 sm:mb-4 md:mb-6 leading-tight">
                              YOUR CUSTOM SEO GROWTH PLAN
                         </h1>
                         <p className="text-sm sm:text-base md:text-lg lg:text-xl xl:text-2xl text-gray-600 leading-relaxed">
                              Tailored for sustainable visibility,
                              <br className="hidden sm:block" />
                              <span className="sm:hidden"> </span>
                              qualified traffic, and measurable results.
                         </p>
                    </div>
               </main>

               {/* Background image at the bottom */}
               <div className="w-full px-1 sm:px-2 md:px-3 lg:px-4 pb-2 sm:pb-4">
                    <img
                         src="/po.png"
                         alt="Skyscrapers view from below"
                         className="w-full object-cover rounded-lg sm:rounded-xl md:rounded-2xl lg:rounded-3xl h-48 sm:h-56 md:h-64 lg:h-72 xl:h-80"
                    />
               </div>
          </div>
     )
}

export default SEOGrowthPlan
