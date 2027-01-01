import { StrictMode, Suspense } from 'react'
import { createRoot } from 'react-dom/client'
import { CatalogApp } from './components/CatalogApp'
import { ErrorBoundary } from './components/ErrorBoundary'
import { loadCatalog } from './lib/api'
import './styles/index.css'

const catalog = loadCatalog()

const loading = (
  <p className="page-status page-status--loading" role="status">
    Loading your system…
  </p>
)

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ErrorBoundary>
      <Suspense fallback={loading}>
        <CatalogApp catalog={catalog} />
      </Suspense>
    </ErrorBoundary>
  </StrictMode>,
)
