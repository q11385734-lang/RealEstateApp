import { useMemo, useState } from 'react'
import type { ComponentType } from 'react'
import { Building2, Map as MapIcon } from 'lucide-react'
import { MapContainer, TileLayer, CircleMarker, Popup } from 'react-leaflet'
import { useAppState } from '../context/AppStateContext'
import { Badge } from '../components/ui/Badge'
import 'leaflet/dist/leaflet.css'

export function MapPage() {
  const { state } = useAppState()
  const buildings = useMemo(
    () => state.buildings.allIds.map((id) => state.buildings.byId[id]).filter((b) => Boolean(b.coordinates)),
    [state],
  )
  const [selectedId, setSelectedId] = useState<string | null>(buildings[0]?.id ?? null)

  const selected = buildings.find((b) => b.id === selectedId) ?? buildings[0] ?? null
  const center: [number, number] = selected?.coordinates ? [selected.coordinates.lat, selected.coordinates.lng] : [24.7136, 46.6753]

  // react-leaflet v5 types + TS 6 bundler-mode can be overly strict; runtime props are correct.
  const RLMapContainer = MapContainer as unknown as ComponentType<Record<string, unknown>>
  const RLTileLayer = TileLayer as unknown as ComponentType<Record<string, unknown>>
  const RLCircleMarker = CircleMarker as unknown as ComponentType<Record<string, unknown>>
  const RLPopup = Popup as unknown as ComponentType<Record<string, unknown>>

  return (
    <div className="grid grid-cols-1 gap-3 lg:grid-cols-[300px_1fr]">
      <div className="rounded-xl border border-slate-200 bg-white p-3 shadow-sm">
        <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
          <MapIcon className="h-4 w-4" /> Buildings map
        </div>
        <div className="mt-1 text-[12px] text-slate-500">Interactive map based on building coordinates.</div>

        <div className="mt-3 space-y-2">
          {buildings.map((b) => (
            <button
              key={b.id}
              type="button"
              onClick={() => setSelectedId(b.id)}
              className={[
                'flex w-full items-center justify-between gap-2 rounded-lg border px-3 py-2 text-left text-sm',
                selectedId === b.id ? 'border-indigo-200 bg-indigo-50' : 'border-slate-200 hover:bg-slate-50',
              ].join(' ')}
            >
              <div className="min-w-0">
                <div className="flex items-center gap-2 font-semibold text-slate-900">
                  <Building2 className="h-4 w-4 text-slate-600" />
                  <span className="truncate">{b.name}</span>
                </div>
                <div className="mt-0.5 truncate text-[11px] text-slate-500">{b.address}</div>
              </div>
              <Badge tone="slate">{b.city ?? '—'}</Badge>
            </button>
          ))}
          {buildings.length === 0 ? (
            <div className="rounded-lg border border-dashed border-slate-200 p-3 text-sm text-slate-600">
              لا توجد مباني لديها إحداثيات بعد.
            </div>
          ) : null}
        </div>
      </div>

      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-200 bg-slate-50 px-3 py-2 text-[11px] font-semibold uppercase tracking-wide text-slate-500">
          Map
        </div>
        <div className="h-[520px]">
          <RLMapContainer center={center} zoom={12} scrollWheelZoom className="h-full w-full">
            <RLTileLayer
              attribution="&copy; OpenStreetMap contributors"
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />
            {buildings.map((b) => {
              const c = b.coordinates
              if (!c) return null
              return (
                <RLCircleMarker
                  key={b.id}
                  center={[c.lat, c.lng]}
                  radius={10}
                  pathOptions={{ color: b.id === selectedId ? '#4f46e5' : '#0f172a', fillColor: '#4f46e5', fillOpacity: 0.35 }}
                  eventHandlers={{ click: () => setSelectedId(b.id) }}
                >
                  <RLPopup>
                    <div className="text-sm font-semibold">{b.name}</div>
                    <div className="text-xs text-slate-600">{b.address}</div>
                    <div className="mt-1 text-xs font-mono text-slate-500">
                      {c.lat.toFixed(4)}, {c.lng.toFixed(4)}
                    </div>
                  </RLPopup>
                </RLCircleMarker>
              )
            })}
          </RLMapContainer>
        </div>
      </div>
    </div>
  )
}

