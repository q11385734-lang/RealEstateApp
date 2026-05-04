import type { ReactNode } from 'react'
import { useMemo } from 'react'
import { LayoutDashboard, FileText, Wrench, Bot, Map as MapIcon } from 'lucide-react'
import { TopBar } from '../components/TopBar'
import type { Role } from '../types/rbac'
import { useRole } from '../context/RoleContext'

export type RouteKey = 'dashboard' | 'invoices' | 'maintenance' | 'ai' | 'map'

export function AppShell(props: { route: RouteKey; setRoute: (r: RouteKey) => void; children: ReactNode }) {
  return (
    <div className="min-h-full bg-slate-50">
      <TopBar />
      <div className="mx-auto grid max-w-6xl grid-cols-1 gap-4 px-4 py-4 md:grid-cols-[220px_1fr]">
        <Sidebar route={props.route} setRoute={props.setRoute} />
        <div className="min-w-0">{props.children}</div>
      </div>
    </div>
  )
}

function Sidebar(props: { route: RouteKey; setRoute: (r: RouteKey) => void }) {
  const { role } = useRole()
  const items = useMemo(() => navForRole(role), [role])

  return (
    <nav className="rounded-xl border border-slate-200 bg-white p-2 shadow-sm">
      {items.map((it) => (
        <button
          key={it.key}
          type="button"
          onClick={() => props.setRoute(it.key)}
          className={[
            'flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm',
            props.route === it.key ? 'bg-indigo-50 text-indigo-700' : 'text-slate-700 hover:bg-slate-50',
          ].join(' ')}
        >
          <it.icon className="h-4 w-4" />
          <span className="truncate">{it.label}</span>
        </button>
      ))}

      <div className="mt-3 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-[11px] text-slate-600">
        Compact view • Excel-like tables
      </div>
    </nav>
  )
}

function navForRole(role: Role) {
  const base = [
    { key: 'dashboard' as const, label: 'Dashboard', icon: LayoutDashboard },
    { key: 'invoices' as const, label: 'Invoices', icon: FileText },
    { key: 'maintenance' as const, label: 'Maintenance', icon: Wrench },
    { key: 'ai' as const, label: 'AI Review', icon: Bot },
    { key: 'map' as const, label: 'Map', icon: MapIcon },
  ]
  if (role === 'tenant') {
    return base.filter((x) => x.key === 'dashboard' || x.key === 'invoices' || x.key === 'ai')
  }
  if (role === 'owner') {
    return base
  }
  return base
}

