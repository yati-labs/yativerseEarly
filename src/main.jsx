import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import App from './App'
import './styles/globals.css'
import { captureAttribution, initMetaPixel } from './lib/tracking'

// After a deploy, a tab opened earlier asks for the old builds' page files, which no longer
// exist, and the page stays blank. Reload once to get the new build. The timestamp stops a
// reload loop if the file is genuinely missing.
window.addEventListener('vite:preloadError', (event) => {
  let last = 0
  try { last = Number(sessionStorage.getItem('reloadedForNewBuild') || 0) } catch {}
  if (Date.now() - last < 60_000) return
  event.preventDefault()
  try { sessionStorage.setItem('reloadedForNewBuild', String(Date.now())) } catch {}
  window.location.reload()
})

// Start the ad pixel on every public page (it used to start only on the campaign pages, so a customer coming back from
// Stripe to /order/confirmed was never counted). Not in the signed-in dashboard.
try {
  captureAttribution()
  if (!window.location.pathname.startsWith('/dashboard')) initMetaPixel()
} catch { /* tracking must never stop the page from loading */ }

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter
      future={{
        v7_startTransition: true,
        v7_relativeSplatPath: true,
      }}
    >
      <App />
    </BrowserRouter>
  </React.StrictMode>
)