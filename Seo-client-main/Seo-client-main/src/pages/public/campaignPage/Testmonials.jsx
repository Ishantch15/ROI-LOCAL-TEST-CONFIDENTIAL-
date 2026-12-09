import { Card, CardContent } from '@/components/ui/card'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { useEffect, useState } from 'react'
import Marquee from 'react-fast-marquee'
import Topclients from '@/assets/Topclients.png'
import LogoCarousel from '@/components/LogoCarousel'

export default function Testimonials() {
     const testimonials = [
          {
               id: 1,
               name: 'Sean',
               image: '/placeholder.svg?height=400&width=400',
               content: 'Great to work with from start to finish. Will be working with the again on future projects.'
          },
          {
               id: 2,
               name: 'Celine Crasto',
               image: '/placeholder.svg?height=400&width=400',
               content: 'The team has been excellent especially Zeeshan he hasdone a wonderful job on my website and when I published it I had a lot of queries of who had done this beautiful informative & user friendly web site.'
          },
          {
               id: 3,
               name: 'Simon kerr',
               image: '/placeholder.svg?height=400&width=400',
               content: 'Good communication and fast reply excellent service. Irecommend everyone.Thanks for your excellent service.'
          },
          {
               id: 4,
               name: 'Selvi Rajain',
               image: '/placeholder.svg?height=400&width=400',
               content: "Very happy with the service and final product. X-strategy Services we're very patient with me and accommodated all my requests. Looking forward to continuing the relationship"
          },
          {
               id: 5,
               name: 'Sarah Wilson',
               image: '/placeholder.svg?height=400&width=400',
               content: "My Approach Is To Ensure Each Project Shines, With Clear Structure And Design Consistency, So It Complements Your CV And Presents Your Work In The Best Possible Light. Let's Create A Portfolio That Stands Out To Potential Employers!"
          }
     ]

     const stats = [
          { id: 1, value: '50k+', label: 'Hours Experties' },
          { id: 2, value: '98%', label: 'Customer Retention' },
          { id: 3, value: '$1M+', label: 'ROI Generated' },
          { id: 3, value: '25%', label: 'Boost Paid Ads' }
     ]

     const [, setCurrentIndex] = useState(0)
     const [isHovered] = useState(false)

     const visibleSlides = 3
     const totalSlides = testimonials.length

     useEffect(() => {
          let interval

          const moveSlide = () => {
               setCurrentIndex((prevIndex) => {
                    const nextIndex = prevIndex + 1
                    return nextIndex >= totalSlides - (visibleSlides + 1) ? 0 : nextIndex
               })
          }

          if (!isHovered) {
               interval = setInterval(moveSlide)
          }

          return () => {
               if (interval) {
                    clearInterval(interval)
               }
          }
     }, [isHovered, totalSlides])

     return (
          <div className=" max-w-full mx-auto p-4 sm:p-6 md:p-8 ">
               <div className="flex flex-col items-center w-full px-4">
                    <div className="text-3xl md:text-4xl lg:text-5xl font-bold text-center -mt-6 mb-4 md:mb-4 opacity-80">Why Partner with Us?</div>
                    <p className="items-center text-center justify-items-center tex max-w-3xl mx-auto font-semibold text-gray-700 mb-4">
                         Our team of seasoned professionals stays ahead of the curve with continuous learning and adherence to ethical SEO practices.
                         With us, you&apos;ll experience personalized service, transparent reporting, and ongoing support, ensuring your business not
                         only meets but exceeds its digital marketing goals.
                    </p>
               </div>
               <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-4 gap-4 md:gap-6 mb-6 md:mb-10 justify-evenly mt-4 text-center px-4 md:px-12">
                    {stats.map((stat) => (
                         <div
                              key={stat.id}
                              className="text-center flex flex-col items-center justify-center p-2 md:p-0">
                              <div className="text-[#FF4500] text-2xl sm:text-3xl md:text-4xl font-bold mb-1 md:mb-0">{stat.value}</div>
                              <div className="text-gray-500 font-extrabold text-xs sm:text-sm md:text-base">{stat.label}</div>
                         </div>
                    ))}
               </div>{' '}
               <div className="flex justify-center">
                    <img
                         src={Topclients}
                         className="h-18 w-[100vh]"
                         alt="Top Clients"
                    />
               </div>
               <div className="pt-4 pb-4">
                    <LogoCarousel />
               </div>
               <div className=" rounded-lg max-w-full mx-auto p-4 sm:p-6 md:p-8 bg-[#F4FAFF]">
                    <h2 className="text-2xl md:text-3xl font-bold mb-8  text-center">What Our Clients Say</h2>
                    <div>
                         <Marquee
                              gradient={true}
                              speed={50}
                              pauseOnHover={true}
                              className="py-4 overflow-hidden w-full">
                              {testimonials.map((testimonial) => (
                                   <div
                                        key={testimonial.id}
                                        className="mx-4 first:ml-0">
                                        <Card className="bg-gray-200 shadow-md hover:shadow-lg transition-shadow duration-300 w-72 flex flex-col h-72">
                                             <CardContent className="p-4 flex flex-col h-full">
                                                  <p className="text-black mb-4 mt-4 leading-relaxed text-sm flex-grow">{testimonial.content}</p>
                                                  <div className="mt-auto border-t pt-4">
                                                       <div className="flex items-center">
                                                            <Avatar className="h-10 w-10 mr-4">
                                                                 <AvatarImage
                                                                      src={testimonial.image}
                                                                      alt={testimonial.name}
                                                                 />
                                                                 <AvatarFallback>
                                                                      {testimonial.name
                                                                           .split(' ')
                                                                           .map((n) => n[0])
                                                                           .join('')}
                                                                 </AvatarFallback>
                                                            </Avatar>
                                                            <div className="text-left">
                                                                 <div className="font-semibold text-gray-900 text-sm">{testimonial.name}</div>
                                                                 {testimonial.role && <div className="text-gray-500 text-xs">{testimonial.role}</div>}
                                                            </div>
                                                       </div>
                                                  </div>
                                             </CardContent>
                                        </Card>
                                   </div>
                              ))}
                         </Marquee>
                    </div>
               </div>
          </div>
     )
}
