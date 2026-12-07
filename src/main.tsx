import { StrictMode } from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
import './index.css'
import App from './App'
import { routeFromPath } from './routes'
import { initAnalytics } from './analytics'

const route = routeFromPath(window.location.pathname)
initAnalytics(route.page === 'post' ? 'blog-post' : route.page)

const container = document.getElementById('root')!
const app = (
  <StrictMode>
    <App route={route} />
  </StrictMode>
)

// Production pages are prerendered (scripts/prerender.mjs), so attach to the
// existing markup; the dev server serves an empty root, so render from scratch.
if (container.firstElementChild) {
  hydrateRoot(container, app)
} else {
  createRoot(container).render(app)
}
