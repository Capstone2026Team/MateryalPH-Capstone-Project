import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource/inter/latin-400.css'
import '@fontsource/inter/latin-500.css'
import '@fontsource/inter/latin-600.css'
import '@fontsource/inter/latin-700.css'
import './index.css'
import { createBrowserRouter, RouterProvider } from 'react-router-dom'
import App from './App'
import { ThemeProvider } from '@materyalph/web-ui'

const rootElement = document.getElementById('root')

if (!rootElement) {
  throw new Error('Root element was not found')
}

const router = createBrowserRouter([{ path: '*', element: <App /> }])
createRoot(rootElement).render(
  <StrictMode>
    <ThemeProvider portal="vendor"><RouterProvider router={router} /></ThemeProvider>
  </StrictMode>,
)
