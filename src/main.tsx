import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import { RoleProvider } from './context/RoleContext.tsx'
import { AppStateProvider } from './context/AppStateContext.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <RoleProvider>
      <AppStateProvider>
        <App />
      </AppStateProvider>
    </RoleProvider>
  </StrictMode>,
)
