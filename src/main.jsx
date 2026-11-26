import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
// Police auto-hébergée (servie depuis meetclean.app, pas depuis Google Fonts)
import '@fontsource-variable/inter'
import './index.css'
import App from './App.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
