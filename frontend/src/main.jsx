import React from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { I18nProvider } from './i18n'
import { ToastProvider } from './components/ui/Toast'
import App from './App'
import './styles/tokens.css'
import './styles/global.css'

const theme = localStorage.getItem('mw_theme')
if (theme) document.documentElement.dataset.theme = theme

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <I18nProvider>
      <ToastProvider>
        <BrowserRouter>
          <App />
        </BrowserRouter>
      </ToastProvider>
    </I18nProvider>
  </React.StrictMode>
)
