import type { ReactNode } from 'react'

export function StatCard(props: { title: string; value: ReactNode; hint?: ReactNode; icon?: ReactNode }) {
  return (
    <section className="rounded-xl border border-slate-200 bg-white p-3 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="text-[11px] font-semibold text-slate-500">{props.title}</div>
          <div className="mt-1 truncate text-xl font-semibold text-slate-900">{props.value}</div>
          {props.hint ? <div className="mt-1 text-[11px] text-slate-500">{props.hint}</div> : null}
        </div>
        {props.icon ? (
          <div className="grid h-9 w-9 shrink-0 place-items-center rounded-xl border border-slate-200 bg-slate-50 text-slate-700">
            {props.icon}
          </div>
        ) : null}
      </div>
    </section>
  )
}
