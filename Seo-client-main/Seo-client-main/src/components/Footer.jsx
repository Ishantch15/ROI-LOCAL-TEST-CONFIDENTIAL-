import { useState } from 'react'
import Reportbug from './Reportbug'

const Footer = () => {
     const [isDialogOpen, setIsDialogOpen] = useState(false)

     return (
          <div className="h-12 bg-gray-900 relative overflow-hidden fixed-bottom">
               <div className="text-white ml-9 justify-between  space-x-2 md:space-x-9  text-xs     opacity-85 pt-3">
                    <button>Terms & Conditions</button>
                    <button>Privacy Policy</button>
                    <button>Refund Policy</button>
                    <button onClick={() => setIsDialogOpen(true)}>Report a bug</button>
               </div>
               <Reportbug
                    className="mr-8 rounded-md"
                    isDialogOpen={isDialogOpen}
                    setIsDialogOpen={setIsDialogOpen}
               />
          </div>
     )
}

export default Footer
