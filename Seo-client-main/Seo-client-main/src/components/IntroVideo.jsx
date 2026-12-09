'use client'

import { useState, useRef, useEffect } from 'react'

// Video Player Inside Modal Component
const VideoPlayerInModal = () => {
     const [isMuted, setIsMuted] = useState(true)
     const [isPlaying, setIsPlaying] = useState(true)
     const videoRef = useRef(null)

     // Ensure video autoplays on mount
     // eslint-disable-next-line no-unused-vars
     useEffect(() => {
          if (videoRef.current) {
               // eslint-disable-next-line no-unused-vars
               videoRef.current.play().catch((error) => {})
          }
     }, [])

     const toggleMute = () => {
          if (videoRef.current) {
               videoRef.current.muted = !videoRef.current.muted
               setIsMuted(!isMuted)
          }
     }

     const togglePlay = () => {
          if (videoRef.current) {
               if (isPlaying) {
                    videoRef.current.pause()
               } else {
                    videoRef.current.play()
               }
               setIsPlaying(!isPlaying)
          }
     }

     return (
          <div className="relative w-full h-[250px] sm:h-[400px] bg-gray-100 rounded-lg overflow-hidden group">
               {/* Video Element */}
               <video
                    ref={videoRef}
                    className="w-full h-full object-contain sm:object-cover"
                    autoPlay
                    loop
                    muted
                    playsInline>
                    {/* Add your video source here */}
                    <source
                         src="https://res.cloudinary.com/dbjcqykzz/video/upload/v1763722815/roivideo_scipma.mp4"
                         type="video/mp4"
                    />
                    {/* Fallback placeholder */}
               </video>

               {/* Video Controls Overlay */}
               <div className="absolute inset-0  bg-opacity-0 group-hover:bg-opacity-20 transition-all duration-300 flex items-center justify-center">
                    <div className="flex space-x-3 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                         {/* Play/Pause Button */}
                         <button
                              onClick={togglePlay}
                              className="bg-black bg-opacity-60 hover:bg-opacity-80 text-white p-3 rounded-full transition-all duration-200"
                              title={isPlaying ? 'Pause' : 'Play'}>
                              {isPlaying ? (
                                   // Pause Icon
                                   <svg
                                        className="w-4 h-4"
                                        fill="currentColor"
                                        viewBox="0 0 20 20">
                                        <path
                                             fillRule="evenodd"
                                             d="M6 4a1 1 0 011 1v10a1 1 0 11-2 0V5a1 1 0 011-1zm4 0a1 1 0 011 1v10a1 1 0 11-2 0V5a1 1 0 011-1z"
                                             clipRule="evenodd"
                                        />
                                   </svg>
                              ) : (
                                   // Play Icon
                                   <svg
                                        className="w-4 h-4 ml-1"
                                        fill="currentColor"
                                        viewBox="0 0 20 20">
                                        <path
                                             fillRule="evenodd"
                                             d="M10 18a8 8 0 100-16 8 8 0 000 16zM9.555 7.168A1 1 0 008 8v4a1 1 0 001.555.832l3-2a1 1 0 000-1.664l-3-2z"
                                             clipRule="evenodd"
                                        />
                                   </svg>
                              )}
                         </button>

                         {/* Mute/Unmute Button */}
                         <button
                              onClick={toggleMute}
                              className="bg-black bg-opacity-60 hover:bg-opacity-80 text-white p-3 rounded-full transition-all duration-200"
                              title={isMuted ? 'Unmute' : 'Mute'}>
                              {isMuted ? (
                                   // Muted Icon
                                   <svg
                                        className="w-4 h-4"
                                        fill="currentColor"
                                        viewBox="0 0 20 20">
                                        <path
                                             fillRule="evenodd"
                                             d="M9.383 3.076A1 1 0 0110 4v12a1 1 0 01-1.617.793L4.617 13H2a1 1 0 01-1-1V8a1 1 0 011-1h2.617l3.766-3.793a1 1 0 011.617.793z"
                                             clipRule="evenodd"
                                        />
                                        <path
                                             d="M12 8l4 4m0-4l-4 4"
                                             stroke="currentColor"
                                             strokeWidth="2"
                                             strokeLinecap="round"
                                        />
                                   </svg>
                              ) : (
                                   // Unmuted Icon
                                   <svg
                                        className="w-4 h-4"
                                        fill="currentColor"
                                        viewBox="0 0 20 20">
                                        <path
                                             fillRule="evenodd"
                                             d="M9.383 3.076A1 1 0 0110 4v12a1 1 0 01-1.617.793L4.617 13H2a1 1 0 01-1-1V8a1 1 0 011-1h2.617l3.766-3.793a1 1 0 011.617.793zM14.657 2.929a1 1 0 011.414 0A9.972 9.972 0 0119 10a9.972 9.972 0 01-2.929 7.071 1 1 0 01-1.414-1.414A7.971 7.971 0 0017 10c0-2.21-.894-4.208-2.343-5.657a1 1 0 010-1.414z"
                                             clipRule="evenodd"
                                        />
                                   </svg>
                              )}
                         </button>
                    </div>
               </div>

               {/* Video Progress Indicator */}
               <div className="absolute bottom-0 left-0 right-0 h-1 bg-gray-300">
                    <div
                         className="h-full bg-blue-500 animate-pulse"
                         style={{ width: '60%' }}></div>
               </div>
          </div>
     )
}

const gradientStyle = {
     background:
          'linear-gradient(to top left, transparent, white, rgba(255, 228, 196, 0.3)), ' +
          'linear-gradient(to bottom right, transparent, white, rgba(255, 228, 196, 0.3))',
     position: 'relative',
     color: '#1f2937' // text-gray-800
}

const IntroVideo = () => {
     return (
          <div
               style={gradientStyle}
               className=" relative overflow-hidden flex flex-col items-center justify-center p-4 mb-10 rounded-2xl">
               {/* Background geometric lines */}
               <div className="absolute inset-0 overflow-hidden z-10">
                    <div className="absolute top-0 right-0 w-full h-full">
                         <svg
                              className="w-full h-full"
                              viewBox="0 0 1200 800"
                              fill="none">
                              <path
                                   d="M800 0L1200 400"
                                   stroke="rgba(0,0,0,0.08)"
                                   strokeWidth="1"
                              />
                              <path
                                   d="M900 0L1200 300"
                                   stroke="rgba(0,0,0,0.12)"
                                   strokeWidth="1"
                              />
                              <path
                                   d="M1000 0L1200 200"
                                   stroke="rgba(0,0,0,0.10)"
                                   strokeWidth="1"
                              />
                              <path
                                   d="M1100 0L1200 100"
                                   stroke="rgba(0,0,0,0.06)"
                                   strokeWidth="1"
                              />
                              <path
                                   d="M700 0L1200 500"
                                   stroke="rgba(0,0,0,0.05)"
                                   strokeWidth="1"
                              />
                              <path
                                   d="M600 0L1200 600"
                                   stroke="rgba(0,0,0,0.09)"
                                   strokeWidth="1"
                              />
                              <path
                                   d="M500 0L1200 700"
                                   stroke="rgba(0,0,0,0.07)"
                                   strokeWidth="1"
                              />
                              <path
                                   d="M400 0L1200 800"
                                   stroke="rgba(0,0,0,0.08)"
                                   strokeWidth="1"
                              />
                         </svg>
                    </div>
               </div>

               {/* Main heading */}
               <div className="relative z-20 mb-6 sm:mb-12 mt-6 text-center px-4">
                    <h2 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-semibold mb-4 sm:mb-6 text-center text-black drop-shadow-sm leading-tight">
                         Smarter SEO Real Results <br />
                         <span className="text-orange-400">See It in Action.</span>
                    </h2>
               </div>

               {/* Video Modal - Clean Version */}
               <div className="relative z-30 w-full max-w-[1000px] h-auto sm:h-[600px] mx-auto px-2 sm:px-4">
                    <div className="bg-white rounded-2xl shadow-2xl p-2 sm:p-8 transform hover:scale-105 transition-transform border border-orange-300 duration-300">
                         {/* Browser-like header */}
                         <div className="flex items-center justify-between mb-2 sm:mb-6 pb-2 sm:pb-4 border-b border-gray-100">
                              <div className="flex items-center space-x-2">
                                   <div className="w-2 h-2 sm:w-3 sm:h-3 rounded-full bg-red-400"></div>
                                   <div className="w-2 h-2 sm:w-3 sm:h-3 rounded-full bg-yellow-400"></div>
                                   <div className="w-2 h-2 sm:w-3 sm:h-3 rounded-full bg-green-400"></div>
                              </div>
                              <div className="flex items-center space-x-2">
                                   <div className="w-4 h-1 sm:w-6 rounded bg-gray-300"></div>
                                   <div className="w-4 h-1 sm:w-6 rounded bg-gray-300"></div>
                                   <div className="w-4 h-1 sm:w-6 rounded bg-gray-300"></div>
                                   <div className="w-4 h-1 sm:w-6 rounded bg-gray-300"></div>
                              </div>
                         </div>

                         {/* Video Player Only */}
                         <VideoPlayerInModal />
                    </div>
               </div>
          </div>
     )
}

export default IntroVideo
