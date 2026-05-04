export function toIsoDate(d: Date) {
  const yyyy = d.getFullYear()
  const mm = String(d.getMonth() + 1).padStart(2, '0')
  const dd = String(d.getDate()).padStart(2, '0')
  return `${yyyy}-${mm}-${dd}`
}

export function parseIsoDate(isoDate: string) {
  const [y, m, d] = isoDate.split('-').map(Number)
  return new Date(y, (m ?? 1) - 1, d ?? 1)
}

export function addMonths(date: Date, months: number) {
  const d = new Date(date)
  const day = d.getDate()
  d.setMonth(d.getMonth() + months)
  // handle month overflow (e.g. Jan 31 + 1 month)
  if (d.getDate() !== day) d.setDate(0)
  return d
}

export function diffInDays(a: Date, b: Date) {
  const ms = 1000 * 60 * 60 * 24
  return Math.floor((a.getTime() - b.getTime()) / ms)
}
