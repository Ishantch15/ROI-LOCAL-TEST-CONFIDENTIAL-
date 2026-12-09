// Copied from https://ui.shadcn.com/docs/components/toast
import { useEffect, useState } from 'react'

import { toast as sonnerToast, Toaster as SonnerToaster } from 'sonner'

// const TOAST_LIMIT = 1
// const TOAST_REMOVE_DELAY = 1000000

export const toastConfig = {
     // ... (copy the configuration from the shadcn/ui documentation)
}

export function useToast() {
     const [toasts, setToasts] = useState([])

     useEffect(() => {
          const listener = (event) => {
               if (event.detail?.type === 'add') {
                    setToasts((toasts) => [...toasts, event.detail.toast])
               }
               if (event.detail?.type === 'remove') {
                    setToasts((toasts) => toasts.filter((toast) => toast.id !== event.detail.toast.id))
               }
          }

          document.addEventListener('toast', listener)

          return () => {
               document.removeEventListener('toast', listener)
          }
     }, [])

     useEffect(() => {
          const timeouts = []

          toasts.forEach((toast) => {
               if (toast.duration) {
                    const timeout = setTimeout(() => {
                         sonnerToast.dismiss(toast.id)
                    }, toast.duration)
                    timeouts.push(timeout)
               }
          })

          return () => {
               timeouts.forEach((timeout) => clearTimeout(timeout))
          }
     }, [toasts])

     return {
          toast: sonnerToast,
          toasts,
          dismiss: sonnerToast.dismiss
     }
}

export function Toaster() {
     return <SonnerToaster {...toastConfig} />
}
