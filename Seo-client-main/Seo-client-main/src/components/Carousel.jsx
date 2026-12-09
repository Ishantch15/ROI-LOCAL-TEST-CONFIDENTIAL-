import { useState, useEffect } from 'react'
import B1 from '@/assets/B1.webp'
import B2 from '@/assets/B2.png'
import B3 from '@/assets/B3.jpeg'

const Carousel = () => {
     const [currentSlide, setCurrentSlide] = useState(0)
     const images = [B1, B2, B3] // Array of imported images

     // Text data for each slide
     const texts = [
          {
               id: 1,
               boldText: '8.2K New Users up by 92.9% compared to the previous period',
               smallText:
                    'Paid Search was the biggest contributor to traffic and conversions at Imoo. Our ad copy and targeting strategies successfully attracted users from key regions like the United Kingdom and Germany.'
          },
          {
               id: 2,
               boldText: 'Users Increased by 1,355.6%, reaching 7.5K users.',
               smallText:
                    'Personalise Wholesale Blanks, a UK-based wholesale supplier, required a significant overhaul of its online presence to better serve its customers and expand its reach. Followed by a robust SEO strategy to increase organic visibility and traffic.'
          },
          {
               id: 3,
               boldText: 'New Users Increased by 727.9% over the preceding period',
               smallText:
                    'The results after the website revamp and Local SEO implementation demonstrate substantial growth in new users of Energy Men Spa, improved engagement rates, and increased visibility for key pages.'
          }
     ]

     useEffect(() => {
          const timer = setInterval(() => {
               setCurrentSlide((prev) => (prev + 1) % images.length)
          }, 5000)
          return () => clearInterval(timer)
     }, [images.length])

     return (
          <>
               <div className="relative h-[65vh] overflow-hidden rounded-lg">
                    {/* Background Images Carousel */}
                    <div className="absolute inset-0">
                         {images.map((img, index) => (
                              <div
                                   key={index}
                                   className={`absolute inset-0 transition-opacity duration-1000 ${
                                        currentSlide === index ? 'opacity-100' : 'opacity-0'
                                   }`}>
                                   <div className="absolute inset-0 bg-black/50" /> {/* Overlay */}
                                   <img
                                        src={img}
                                        alt={`Slide ${index + 1}`}
                                        className="h-full w-full object-cover"
                                   />
                              </div>
                         ))}
                    </div>

                    {/* Content */}
                    <div className="relative z-10 mx-auto flex h-full max-w-6xl flex-col justify-center px-4 text-white">
                         <div className="mb-2 flex items-center space-x-2"></div>

                         {/* Dynamic Text */}
                         <div className="mt-4">
                              <p className="text-3xl sm:text-4xl md:text-5xl font-bold">{texts[currentSlide].boldText}</p>
                              <p className="text-base sm:text-lg mt-2">{texts[currentSlide].smallText}</p>
                         </div>
                    </div>

                    {/* Slide Indicators */}
                    <div className="absolute bottom-4 left-1/2 z-10 flex -translate-x-1/2 space-x-2">
                         {images.map((_, index) => (
                              <button
                                   key={index}
                                   onClick={() => setCurrentSlide(index)}
                                   className={`h-2 w-2 rounded-full transition-all ${currentSlide === index ? 'bg-white w-6' : 'bg-white/50'}`}
                              />
                         ))}
                    </div>
               </div>

               <div className="bg-black">{/* Add content here if needed */}</div>
          </>
     )
}

export default Carousel
