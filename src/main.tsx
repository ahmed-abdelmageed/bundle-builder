import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'
import './index.css'
import { loadCatalog } from './lib/api'

const catalog = await loadCatalog()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App catalog={catalog} />
  </StrictMode>,
)
