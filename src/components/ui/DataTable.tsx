import type { ReactNode } from 'react'

export interface Column<T> {
  key: string
  header: ReactNode
  widthClassName?: string
  cell: (row: T) => ReactNode
  align?: 'left' | 'center' | 'right'
}

export function DataTable<T>(props: { columns: Column<T>[]; rows: T[]; getRowKey: (row: T) => string }) {
  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
      <div className="max-h-[440px] overflow-auto">
        <table className="w-full border-separate border-spacing-0 text-[12px]">
          <thead className="sticky top-0 z-[1] bg-slate-50">
            <tr>
              {props.columns.map((c) => (
                <th
                  key={c.key}
                  className={[
                    'border-b border-slate-200 px-3 py-2 text-[11px] font-semibold uppercase tracking-wide text-slate-500',
                    c.widthClassName ?? '',
                    c.align === 'right' ? 'text-right' : c.align === 'center' ? 'text-center' : 'text-left',
                  ].join(' ')}
                >
                  {c.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {props.rows.map((r, idx) => (
              <tr key={props.getRowKey(r)} className={idx % 2 === 0 ? 'bg-white' : 'bg-slate-50/40'}>
                {props.columns.map((c) => (
                  <td
                    key={c.key}
                    className={[
                      'border-b border-slate-100 px-3 py-2 align-middle text-slate-800',
                      c.align === 'right' ? 'text-right' : c.align === 'center' ? 'text-center' : 'text-left',
                    ].join(' ')}
                  >
                    {c.cell(r)}
                  </td>
                ))}
              </tr>
            ))}
            {props.rows.length === 0 ? (
              <tr>
                <td className="px-3 py-8 text-center text-sm text-slate-500" colSpan={props.columns.length}>
                  لا توجد بيانات
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>
    </div>
  )
}
