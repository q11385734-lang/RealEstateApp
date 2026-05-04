export function newId(prefix?: string) {
  const core =
    typeof crypto !== 'undefined' && 'randomUUID' in crypto ? crypto.randomUUID() : fallbackUuid()
  return prefix ? `${prefix}_${core}` : core
}

function fallbackUuid() {
  // RFC4122-ish, good enough for local mock IDs
  const s: string[] = []
  const hex = '0123456789abcdef'
  for (let i = 0; i < 36; i++) s[i] = hex[Math.floor(Math.random() * 16)]
  s[14] = '4'
  s[19] = hex[(parseInt(s[19] ?? '0', 16) & 0x3) | 0x8]
  s[8] = s[13] = s[18] = s[23] = '-'
  return s.join('')
}
