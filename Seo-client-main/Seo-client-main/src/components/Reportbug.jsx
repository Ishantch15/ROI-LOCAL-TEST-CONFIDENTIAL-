import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { useState } from 'react'

// Custom InputField component
const InputField = ({ label, type, value, onChange, placeholder, error }) => (
     <div className="flex flex-col gap-2 mb-4">
          <label className="text-sm font-medium text-gray-700">{label}</label>
          <input
               type={type}
               value={value}
               onChange={onChange}
               placeholder={placeholder}
               className={`border ${error ? 'border-red-500' : 'border-gray-300'} rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-orange-400`}
               aria-label={label}
          />
          {error && <span className="text-sm text-red-500">{error}</span>}
     </div>
)

export default function Reportbug({ isDialogOpen, setIsDialogOpen }) {
     const [formData, setFormData] = useState({
          name: '',
          email: '',
          url: '',
          comments: '',
          file: null
     })

     const [errors, setErrors] = useState({
          url: ''
     })

     //  const validateUrl = (url) => {
     //       // const urlPattern = /^(https?:\/\/)?([\w.-]+)\.[a-z]{2,6}([\/\w.-]*)*\/?$/;
     //       //   return urlPattern.test(url)
     //  }

     const handleSubmit = (e) => {
          e.preventDefault()

          // Validate URL
          //   if (!validateUrl(formData.url)) {
          //        setErrors({ ...errors, url: 'Please enter a valid URL' })
          //        return
          //   }

          // Handle form submission logic here

          setIsDialogOpen(false)
          setFormData({ name: '', email: '', url: '', comments: '', file: null })
          setErrors({ url: '' })
     }

     const handleFileChange = (e) => {
          setFormData({ ...formData, file: e.target.files[0] })
     }

     return (
          <Dialog
               open={isDialogOpen}
               onOpenChange={setIsDialogOpen}>
               <DialogContent className="sm:max-w-[625px] mx-4 sm:mx-auto">
                    <DialogHeader>
                         <DialogTitle>Report a Bug</DialogTitle>
                         <DialogDescription>Please fill out the form below to report a bug.</DialogDescription>
                    </DialogHeader>
                    <form
                         onSubmit={handleSubmit}
                         className="space-y-4">
                         <InputField
                              label="Name"
                              type="text"
                              value={formData.name}
                              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                              placeholder="Enter your name"
                              required
                         />
                         <InputField
                              label="Email"
                              type="email"
                              value={formData.email}
                              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                              placeholder="Enter your email"
                              required
                         />
                         <InputField
                              label="URL"
                              type="text" // Changed from "url" to "text"
                              value={formData.url}
                              onChange={(e) => setFormData({ ...formData, url: e.target.value })}
                              placeholder="Enter the URL where the bug occurred"
                              error={errors.url}
                              required
                         />

                         <div>
                              <label className="text-sm font-medium text-gray-700">Comments</label>
                              <textarea
                                   value={formData.comments}
                                   onChange={(e) => setFormData({ ...formData, comments: e.target.value })}
                                   className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-orange-400"
                                   placeholder="Describe the bug"
                              />
                         </div>
                         <div>
                              <label className="text-sm font-medium text-gray-700">Drag-and-drop file here or upload</label>
                              <input
                                   type="file"
                                   onChange={handleFileChange}
                                   className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-orange-400"
                              />
                         </div>
                         <div className="flex justify-end space-x-2">
                              <Button
                                   type="button"
                                   onClick={() => setIsDialogOpen(false)}
                                   className="bg-gray-500 hover:bg-gray-600">
                                   CANCEL
                              </Button>
                              <Button
                                   type="submit"
                                   className="bg-primary-color hover:bg-[#EA580C]">
                                   SEND
                              </Button>
                         </div>
                    </form>
               </DialogContent>
          </Dialog>
     )
}
