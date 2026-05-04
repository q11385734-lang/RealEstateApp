import type { ReactNode } from 'react'

export type BadgeTone = 'slate' | 'green' | 'amber' | 'red' | 'indigo'

const tones: Record<BadgeTone, string> = {
  slate: 'border-slate-200 bg-slate-50 text-slate-700',
  green: 'border-emerald-200 bg-emerald-50 text-emerald-800',
  amber: 'border-amber-200 bg-amber-50 text-amber-800',
  red: 'border-rose-200 bg-rose-50 text-rose-800',
  indigo: 'border-indigo-200 bg-indigo-50 text-indigo-800',
}

export function Badge(props: { children: ReactNode; tone?: BadgeTone }) {
  const tone = props.tone ?? 'slate'
  return (
    <span className={`inline-flex items-center rounded-md border px-2 py-0.5 text-[11px] font-semibold ${tones[tone]}`}>
      {props.children}
    </span>
  )
}
