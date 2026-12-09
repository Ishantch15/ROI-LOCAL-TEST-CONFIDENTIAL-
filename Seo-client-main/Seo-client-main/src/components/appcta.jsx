'use client'

import { toast } from 'react-hot-toast'

export default function AppCTASplit() {
     const handleComingSoon = (platform) => {
          toast.success(`🚀 ${platform} app is launching soon! We'll notify you when it's ready.`, {
               duration: 4000,
               position: 'top-center',
               style: {
                    background: '#1e293b',
                    color: '#fff',
                    padding: '16px',
                    borderRadius: '12px'
               },
               iconTheme: {
                    primary: '#8b5cf6',
                    secondary: '#fff'
               }
          })
     }

     return (
          <>
               <section className="relative -mb-20 overflow-hidden bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 py-12 px-6">
                    {/* Subtle background effects */}
                    <div className="absolute inset-0 overflow-hidden opacity-30">
                         <div className="absolute top-1/4 -left-48 w-96 h-96 bg-purple-500/20 rounded-full blur-3xl"></div>
                         <div className="absolute bottom-1/4 -right-48 w-96 h-96 bg-indigo-500/20 rounded-full blur-3xl"></div>
                    </div>

                    <div className="relative max-w-7xl mx-auto">
                         <div className="grid lg:grid-cols-2 gap-2 items-center">
                              {/* Left Side - Phone Mockup */}
                              <div className="flex justify-center lg:justify-center">
                                   <div className="relative">
                                        {/* Glow effect behind phone */}
                                        <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/20 to-purple-500/20 blur-3xl scale-110"></div>

                                        {/* Phone mockup */}
                                        <div className="relative  w-64 md:w-80 aspect-[10.5/19] bg-gradient-to-br from-slate-800 to-slate-900 rounded-[3rem] border-8 border-slate-700 shadow-2xl overflow-hidden">
                                             {/* Phone notch */}
                                             <div className="absolute top-0 left-1/2 transform -translate-x-1/2 w-32 h-6 bg-slate-950 rounded-b-3xl z-10"></div>

                                             {/* Screen content placeholder */}
                                             <div className="w-full h-full bg-gradient-to-b from-slate-900 to-slate-800 p-6 flex flex-col items-center justify-center">
                                                  {/* App icon placeholder */}
                                                  <div
                                                       className=" rounded-2xl mb-4 flex items-center justify-center
    ">
                                                       <img
                                                            src="/4.png" // ← your image path
                                                            alt="Analytics Icon"
                                                            width={140}
                                                            height={140}
                                                            placeholder="blur"
                                                            className="object-contain"
                                                       />
                                                  </div>

                                                  <p className="text-slate-300 -mt-10 text-base text-center mb-12">SEO Campaign Tracker</p>

                                                  {/* Fake dashboard elements */}
                                                  <div className="w-full space-y-3">
                                                       <div className="bg-slate-700/50 rounded-lg p-3 backdrop-blur-sm">
                                                            <div className="flex justify-between items-center mb-2">
                                                                 <span className="text-slate-300 text-xs">Active Campaigns</span>
                                                                 <span className="text-green-400 font-bold text-sm">12</span>
                                                            </div>
                                                            <div className="w-full bg-slate-600 rounded-full h-2">
                                                                 <div
                                                                      className="bg-gradient-to-r from-green-500 to-emerald-500 h-2 rounded-full"
                                                                      style={{ width: '75%' }}></div>
                                                            </div>
                                                       </div>

                                                       <div className="bg-slate-700/50 rounded-lg p-3 backdrop-blur-sm">
                                                            <div className="flex justify-between items-center mb-2">
                                                                 <span className="text-slate-300 text-xs">Keywords Ranked</span>
                                                                 <span className="text-blue-400 font-bold text-sm">248</span>
                                                            </div>
                                                            <div className="w-full bg-slate-600 rounded-full h-2">
                                                                 <div
                                                                      className="bg-gradient-to-r from-blue-500 to-indigo-500 h-2 rounded-full"
                                                                      style={{ width: '60%' }}></div>
                                                            </div>
                                                       </div>

                                                       <div className="bg-slate-700/50 rounded-lg p-3 backdrop-blur-sm">
                                                            <div className="flex justify-between items-center mb-2">
                                                                 <span className="text-slate-300 text-xs">Traffic Growth</span>
                                                                 <span className="text-purple-400 font-bold text-sm">+45%</span>
                                                            </div>
                                                            <div className="w-full bg-slate-600 rounded-full h-2">
                                                                 <div
                                                                      className="bg-gradient-to-r from-purple-500 to-pink-500 h-2 rounded-full"
                                                                      style={{ width: '85%' }}></div>
                                                            </div>
                                                       </div>
                                                  </div>
                                             </div>
                                        </div>
                                   </div>
                              </div>

                              {/* Right Side - Content */}
                              <div className="text-center sm:text-left sm:-ml-8">
                                   <h2 className="text-4xl md:text-5xl lg:text-6xl font-bold text-white mb-5 sm:mb-6 leading-tight">
                                        Track Your Growth{' '}
                                        <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#FF7601] to-purple-600">
                                             Anywhere, Anytime
                                        </span>
                                   </h2>

                                   <p className="text-lg md:text-xl text-slate-400 mb-8 leading-relaxed">
                                        Manage your SEO campaigns on the move. Monitor rankings, track performance, and stay ahead of the
                                        competition—all from your mobile device.
                                   </p>

                                   {/* App Store Buttons */}
                                   <div className="flex flex-col sm:flex-row gap-4">
                                        {/* App Store Button */}
                                        <button
                                             onClick={() => handleComingSoon('iOS')}
                                             className="group relative px-6 py-3 bg-slate-800/80 backdrop-blur-sm rounded-xl border border-slate-700/50 hover:border-orange-500/50 transition-all duration-300 hover:shadow-lg hover:shadow-orange-500/20 flex items-center justify-center gap-3">
                                             <div className="p-2 rounded-lg bg-white/5 group-hover:bg-white/10 transition-colors">
                                                  <img
                                                       src="https://res.cloudinary.com/dbjcqykzz/image/upload/v1765446462/app-store_rve0dx.png"
                                                       alt="App Store"
                                                       className="w-6 h-6"
                                                  />
                                             </div>
                                             <div className="text-left">
                                                  <p className="text-xs text-slate-400 font-medium">Download on the</p>
                                                  <p className="text-base font-bold text-white">App Store</p>
                                             </div>
                                        </button>

                                        {/* Play Store Button */}
                                        <button
                                             onClick={() => handleComingSoon('Android')}
                                             className="group relative px-6 py-3 bg-slate-800/80 backdrop-blur-sm rounded-xl border border-slate-700/50 hover:border-orange-500/50 transition-all duration-300 hover:shadow-lg hover:shadow-orange-500/20 flex items-center justify-center gap-3">
                                             <div className="p-2 rounded-lg bg-white/5 group-hover:bg-white/10 transition-colors">
                                                  <img
                                                       src="https://res.cloudinary.com/dbjcqykzz/image/upload/v1765446462/app_bnmuha.png"
                                                       alt="Google Play"
                                                       className="w-6 h-6"
                                                  />
                                             </div>
                                             <div className="text-left">
                                                  <p className="text-xs text-slate-400 font-medium">Get it on</p>
                                                  <p className="text-base font-bold text-white">Google Play</p>
                                             </div>
                                        </button>
                                   </div>
                              </div>
                         </div>
                    </div>
               </section>
          </>
     )
}
