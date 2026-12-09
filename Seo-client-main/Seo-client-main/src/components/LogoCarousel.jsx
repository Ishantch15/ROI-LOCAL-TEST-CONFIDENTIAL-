import { useRef } from 'react'
import { Swiper, SwiperSlide } from 'swiper/react'
import { Navigation, Autoplay } from 'swiper/modules'
import 'swiper/css'
import 'swiper/css/navigation'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import see1 from '@/assets/see1.webp'
import gnews from '@/assets/gnews.webp'
import Jio from '@/assets/Jio.webp'

import see3 from '@/assets/see3.webp'

import ani from '@/assets/ani.webp'
import dailyhunt from '@/assets/dailyhunt.webp'

const LogoCarousel = () => {
     const navigationPrevRef = useRef(null)
     const navigationNextRef = useRef(null)

     const logos = [
          {
               id: 1,
               name: 'See1',
               image: see1,
               alt: 'See1 Logo'
          },
          {
               id: 2,
               name: 'gnews',
               image: gnews,
               alt: 'gnews logo'
          },

          {
               id: 3,
               name: 'See3',
               image: see3,
               alt: 'See3 Logo'
          },
          {
               id: 4,
               name: 'dailyhunt',
               image: dailyhunt,
               alt: 'daily hunt'
          },
          {
               id: 5,
               name: 'Jio',
               image: Jio,
               alt: 'Jio Logo'
          },

          {
               id: 6,
               name: 'ANI',
               image: ani,
               alt: 'ANI Logo'
          }
     ]

     return (
          <div className="mx-auto px-4">
               <h2 className="text-2xl font-bold text-center text-navy-900 mb-8">As Seen On</h2>

               <div className="relative group">
                    <style>
                         {`
                              .swiper-button-next,
                              .swiper-button-prev {
                                   display: none;
                              }
                         `}
                    </style>
                    <Swiper
                         modules={[Navigation, Autoplay]}
                         spaceBetween={40}
                         slidesPerView={1}
                         loop={true}
                         speed={800}
                         loopAdditionalSlides={logos.length}
                         autoplay={{
                              delay: 2000,
                              disableOnInteraction: false,
                              pauseOnMouseEnter: true,
                              enabled: true
                         }}
                         navigation={{
                              prevEl: navigationPrevRef.current,
                              nextEl: navigationNextRef.current
                         }}
                         onBeforeInit={(swiper) => {
                              if (typeof swiper.params.navigation !== 'boolean') {
                                   const navigation = swiper.params.navigation
                                   if (navigation !== null) {
                                        navigation.prevEl = navigationPrevRef.current
                                        navigation.nextEl = navigationNextRef.current
                                   }
                              }
                         }}
                         breakpoints={{
                              640: {
                                   slidesPerView: 2
                              },
                              768: {
                                   slidesPerView: 3
                              },
                              1024: {
                                   slidesPerView: 4
                              },
                              1280: {
                                   slidesPerView: 5
                              }
                         }}
                         className="px-8">
                         {logos.map((logo) => (
                              <SwiperSlide key={logo.id}>
                                   <div className="flex items-center justify-center p-4 h-16 bg-white rounded-lg hover:shadow-md transition-all duration-300">
                                        <img
                                             src={logo.image}
                                             alt={logo.alt}
                                             className="max-h-16 w-auto object-contain rounded-lg"
                                        />
                                   </div>
                              </SwiperSlide>
                         ))}
                    </Swiper>

                    <button
                         ref={navigationPrevRef}
                         className="absolute left-0 top-1/2 -translate-y-1/2 w-8 h-8 flex items-center justify-center bg-white rounded-full shadow-md z-10 hover:bg-gray-50 transition-all duration-300 opacity-0 group-hover:opacity-100">
                         <ChevronLeft className="w-4 h-4 text-gray-600" />
                    </button>
                    <button
                         ref={navigationNextRef}
                         className="absolute right-0 top-1/2 -translate-y-1/2 w-8 h-8 flex items-center justify-center bg-white rounded-full shadow-md z-10 hover:bg-gray-50 transition-all duration-300 opacity-0 group-hover:opacity-100">
                         <ChevronRight className="w-4 h-4 text-gray-600" />
                    </button>
               </div>
          </div>
     )
}

export default LogoCarousel
