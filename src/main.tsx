import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './styles/global.css'
import App from './App'
import { BRAND } from './config/brand'

// Keep the tab in step with the brand config rather than with index.html.
document.title = BRAND.title
document
  .querySelector('meta[name="description"]')
  ?.setAttribute('content', BRAND.description)

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
