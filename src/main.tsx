import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App'
import { loadCatalog } from './lib/store'

const root = createRoot(document.getElementById('root')!)
const render = () => root.render(<StrictMode><App /></StrictMode>)

// Load live catalog first (max 4s), then render; seed data is used if it fails.
Promise.race([loadCatalog().catch(() => undefined), new Promise((r) => setTimeout(r, 4000))]).finally(render)
