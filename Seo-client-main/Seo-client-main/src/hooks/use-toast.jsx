// src/hooks/use-toast.jsx
import { toast } from 'react-hot-toast'

export const useToast = () => {
     const showToast = (message, type = 'success') => {
          const toastOptions = {
               position: 'top-center',
               style: {
                    fontSize: '12px',
                    maxWidth: '400px',
                    padding: '4px'
               }
          }

          if (type === 'success') {
               toast.success(message, toastOptions)
          } else if (type === 'error') {
               toast.error(message, toastOptions)
          } else {
               toast(message, toastOptions)
          }
     }

     return { showToast }
}
