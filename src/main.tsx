import { Toaster } from '@/components/ui/toaster'
import React from 'react'
import ReactDOM from 'react-dom/client'
import { Provider } from '@/components/ui/provider'
import { AuthProvider } from '@/auth/AuthProvider'
import Router from '@/routes/Router'
import './workspace.css'

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode><Provider><AuthProvider><Router /></AuthProvider><Toaster /></Provider></React.StrictMode>,
)
