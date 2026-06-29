import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'
import './index.css'
import { AuthProvider } from './context/AuthContext.jsx' // 👈 Yeh import sahi hona chahiye

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <AuthProvider> {/* 👈 AuthProvider se App wrap hona chahiye */}
      <App />
    </AuthProvider>
  </React.StrictMode>,
)