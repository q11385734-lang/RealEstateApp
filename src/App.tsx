import { useState } from 'react'
import type { RouteKey } from './layout/AppShell'
import { AppShell } from './layout/AppShell'
import { DashboardPage } from './pages/DashboardPage'
import { InvoicesPage } from './pages/InvoicesPage'
import { MaintenancePage } from './pages/MaintenancePage'
import { AiReviewPage } from './pages/AiReviewPage'
import { MapPage } from './pages/MapPage'

export default function App() {
  const [route, setRoute] = useState<RouteKey>('dashboard')

  return (
    <AppShell route={route} setRoute={setRoute}>
      {route === 'dashboard' ? <DashboardPage /> : null}
      {route === 'invoices' ? <InvoicesPage /> : null}
      {route === 'maintenance' ? <MaintenancePage /> : null}
      {route === 'ai' ? <AiReviewPage /> : null}
      {route === 'map' ? <MapPage /> : null}
    </AppShell>
  )
}
