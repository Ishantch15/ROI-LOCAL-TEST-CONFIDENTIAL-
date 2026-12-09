import { Toaster } from 'react-hot-toast'
const ToastWrapper = ({ children }) => {
     return (
          <>
               {/* <Toaster
        position="top-right" // Customize position (e.g., top-right, bottom-left, etc.)
        toastOptions={{
          // Customize default styles for all toasts
          style: {
            background: '#333', // Dark background
            color: '#fff', // White text
          },
          // Customize success toasts
          success: {
            style: {
              background: '#4CAF50', // Green background for success
              color: '#fff',
            },
            iconTheme: {
              primary: '#fff', // White icon
              secondary: '#4CAF50', // Green background for icon
            },
          },
          // Customize error toasts
          error: {
            style: {
              background: '#F44336', // Red background for error
              color: '#fff',
            },
            iconTheme: {
              primary: '#fff', // White icon
              secondary: '#F44336', // Red background for icon
            },
          },
          // Customize loading toasts
          loading: {
            style: {
              background: '#333', // Dark background
              color: '#fff',
            },
          },
        }}
      /> */}
               <Toaster
                    position="top-center"
                    toastOptions={{
                         style: {
                              fontSize: '12px',
                              maxWidth: '400px',
                              padding: '4px'
                         },
                         success: {
                              style: {
                                   background: 'green',
                                   color: 'white'
                              }
                         },
                         error: {
                              style: {
                                   background: '#FF4B4B',
                                   color: 'white'
                              }
                         }
                    }}
               />
               {children}
          </>
     )
}
export default ToastWrapper
