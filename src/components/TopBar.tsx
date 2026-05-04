import { RoleSwitcher } from './RoleSwitcher'
import { useAppState } from '../context/AppStateContext'
import { Building2, RefreshCcw } from 'lucide-react'

export function TopBar() {
  const { actions } = useAppState()

  return (
    <header className="sticky top-0 z-10 border-b border-slate-200 bg-white/80 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3">
        <div className="flex items-center gap-3">
          <div className="grid h-9 w-9 place-items-center rounded-xl bg-indigo-600 text-white">
            <Building2 className="h-4 w-4" />
          </div>
          <div className="leading-tight">
            <div className="text-sm font-semibold text-slate-900">Real Estate & Property Management</div>
            <div className="text-xs text-slate-500">Compact tables • RBAC • Finance • AI mocks</div>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <RoleSwitcher />
          <button
            className="inline-flex items-center gap-2 rounded-md border border-slate-200 bg-white px-3 py-1.5 text-sm shadow-sm hover:bg-slate-50"
            onClick={actions.resetToMock}
            type="button"
          >
            <RefreshCcw className="h-4 w-4" />
            Reset Mock Data
          </button>
        </div>
      </div>
    </header>
  )
}
