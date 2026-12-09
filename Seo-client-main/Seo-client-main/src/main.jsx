// src/main.jsx
import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App'
import './index.css'
import ToastWrapper from './utils/ToastWrapper'

ReactDOM.createRoot(document.getElementById('root')).render(
     <React.StrictMode>
          <ToastWrapper>
               <App />
          </ToastWrapper>
     </React.StrictMode>
)
