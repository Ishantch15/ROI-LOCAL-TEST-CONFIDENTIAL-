import { DotLottieReact } from '@lottiefiles/dotlottie-react'
const KnowledgeBase = () => {
     return (
          <div className="min-h-[85vh] opacity-75 flex flex-col items-center  text-white  bg-slate-200">
               {/* Development Mode Badge */}

               <DotLottieReact
                    className="w-1/2 h-64"
                    src="https://lottie.host/4b04d65f-a83a-4629-be26-1bbc87552e36/bRjw1mzOnp.lottie"
                    loop
                    autoplay
               />

               {/* Main Content */}
               <div className="text-center space-y-8 max-w-2xl ">
                    <h1 className="text-5xl md:text-6xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-orange-600 to-purple-600">
                         Something Awesome is Coming Soon!
                    </h1>
                    <p className="text-lg text-black font-bold">
                         We are working hard to bring you an amazing experience. Stay tuned and be the first to know when we launch!
                    </p>

                    <div></div>

                    {/* Notify Me Button */}
               </div>
          </div>
     )
}

export default KnowledgeBase
