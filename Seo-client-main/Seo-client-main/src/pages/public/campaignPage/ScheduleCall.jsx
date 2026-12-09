import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

import { useState } from 'react'
import Schedule from '@/assets/Schedule.webp'

export default function ScheduleCall() {
     const [isDialogOpen, setIsDialogOpen] = useState(false)
     const [formData, setFormData] = useState({
          name: '',
          email: '',
          company: '',
          message: ''
     })

     const handleSubmit = (e) => {
          e.preventDefault()

          setIsDialogOpen(false)
          setFormData({ name: '', email: '', company: '', message: '' })
     }

     return (
          <div className="text-white w-full -pt-2 px-2 sm:px-4 pb-4 box-shadow-lg">
               <div className="container mx-auto px-2 sm:px-4 py-2">
                    {/* Flex container for image and content */}
                    <div className="flex flex-col md:flex-row gap-4 rounded-lg bg-gray-900">
                         {/* Left Column - Image */}
                         <div className="w-full md:w-1/2 h-[200px] sm:h-[300px] md:h-auto">
                              <img
                                   src={Schedule}
                                   alt="Portrait"
                                   className="object-cover w-full h-full rounded-t-lg md:rounded-l-lg md:rounded-r-none"
                              />
                         </div>

                         {/* Right Column - Content */}
                         <div className="w-full md:w-1/2 px-4 sm:px-6 md:px-4 pb-6 md:pb-5">
                              {/* Title */}
                              <div className="border-[#0EA5E9] rounded md:mt-12 pt-4">
                                   <div className="mb-4 md:mb-6">
                                        <h1 className="text-2xl sm:text-3xl font-extrabold text-center md:text-left">Our Mission</h1>
                                   </div>
                                   <span className="block text-base sm:text-lg md:text-lg font-semibold leading-relaxed max-w-4xl">
                                        Our mission is to empower businesses with the tools and strategies they need to succeed online. We believe in
                                        building long-term relationships with our clients, rooted in trust, transparency, and mutual success. By
                                        combining our technical expertise with a deep understanding of your business, we create digital solutions that
                                        deliver real impact.
                                   </span>
                              </div>

                              {/* Insights Grid */}
                              <div className="flex flex-wrap gap-8 sm:gap-14 justify-evenly"></div>

                              {/* Schedule Call Button Container */}
                              <div className="w-full px-4 sm:px-6 md:px-0 mt-6 md:mt-4">
                                   <Dialog
                                        open={isDialogOpen}
                                        onOpenChange={setIsDialogOpen}>
                                        <DialogTrigger asChild>
                                             <Button className="w-full md:max-w-md bg-primary-color hover:bg-[#EA580C] text-white rounded-md text-base sm:text-lg font-semibold">
                                                  Schedule a Call
                                             </Button>
                                        </DialogTrigger>
                                        <DialogContent className="sm:max-w-[425px] mx-4 sm:mx-auto">
                                             <DialogHeader>
                                                  <DialogTitle>Schedule a Call</DialogTitle>
                                                  <DialogDescription>Fill out the form below to schedule a call with our team.</DialogDescription>
                                             </DialogHeader>
                                             <form
                                                  onSubmit={handleSubmit}
                                                  className="space-y-4">
                                                  <div>
                                                       <Label htmlFor="name">Name</Label>
                                                       <Input
                                                            id="name"
                                                            value={formData.name}
                                                            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                                            required
                                                            className="w-full"
                                                       />
                                                  </div>
                                                  <div>
                                                       <Label htmlFor="email">Email</Label>
                                                       <Input
                                                            id="email"
                                                            type="email"
                                                            value={formData.email}
                                                            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                                            required
                                                            className="w-full"
                                                       />
                                                  </div>
                                                  <div>
                                                       <Label htmlFor="company">Company</Label>
                                                       <Input
                                                            id="company"
                                                            value={formData.company}
                                                            onChange={(e) => setFormData({ ...formData, company: e.target.value })}
                                                            required
                                                            className="w-full"
                                                       />
                                                  </div>
                                                  <div>
                                                       <Label htmlFor="message">Message</Label>
                                                       <Input
                                                            id="message"
                                                            value={formData.message}
                                                            onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                                                            className="w-full"
                                                       />
                                                  </div>
                                                  <Button
                                                       type="submit"
                                                       className="w-full">
                                                       Submit
                                                  </Button>
                                             </form>
                                        </DialogContent>
                                   </Dialog>
                              </div>
                         </div>
                    </div>
               </div>
          </div>
     )
}
