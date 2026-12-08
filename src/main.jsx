import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import { getLogoSrc } from './utils/holidayLogo.js'

// Favicon acorde a la temporada (navideño del 25 nov al 31 dic)
const favicon = document.querySelector('link[rel="icon"]')
if (favicon) favicon.href = getLogoSrc()

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
