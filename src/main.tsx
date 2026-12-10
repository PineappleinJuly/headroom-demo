import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource/titillium-web/600.css'
import '@fontsource/public-sans/400.css'
import '@fontsource/public-sans/500.css'
import '@fontsource/public-sans/600.css'
import '@fontsource/public-sans/700.css'
import './styles/tokens.css'
import './styles/base.css'
import { App } from './app/App'

// SVG edge refraction behind glass only renders in Chromium; elsewhere glass keeps a plain blur.
const brands = (navigator as Navigator & { userAgentData?: { brands: { brand: string }[] } }).userAgentData?.brands
if (brands?.some((b) => b.brand === 'Chromium')) document.documentElement.classList.add('refraction')

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
