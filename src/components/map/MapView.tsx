import { useState, useMemo } from 'react';
import {
  MapContainer,
  TileLayer,
  Polyline,
  CircleMarker,
  Popup,
  Tooltip as MapTooltip,
  useMap,
} from 'react-leaflet';
import {
  Layers,
  Eye,
  EyeOff,
  ChevronDown,
  ChevronUp,
  MapPin,
  Upload,
  X,
} from 'lucide-react';
import {
  criticalPoints,
  neighborhoods,
  infrastructure,
  rioSaliCoordinates,
  multitemporalTraces,
  drainageInfrastructure,
  SYSTEM_CONSTANTS,
} from '../../data/mockData';
import UncertaintyBadge from '../common/UncertaintyBadge';
import type { CriticalPoint, Neighborhood } from '../../types';

const MAP_CENTER: [number, number] = [-26.82, -65.18];
const MAP_ZOOM = 12;

// Layer configuration
interface LayerConfig {
  id: string;
  label: string;
  color: string;
  visible: boolean;
}

const POINT_COLORS: Record<string, string> = {
  puente: '#f97316',
  canal: '#2EB1FF',
  punto_anegamiento: '#ef4444',
  monitoreo: '#22c55e',
  equipamiento: '#F4DC00',
  descarga: '#a855f7',
  estrechamiento: '#f59e0b',
  drenaje: '#06b6d4',
  obstruccion: '#dc2626',
  reja_captacion: '#8b5cf6',
};

const MULTITEMPORAL_COLORS: Record<number, string> = {
  1944: '#1e3a5f',
  1968: '#2563eb',
  2000: '#60a5fa',
  2013: '#93c5fd',
  2025: '#ffffff',
};

const DRAINAGE_COLORS: Record<string, string> = {
  operativo: '#22c55e',
  deteriorado: '#f59e0b',
  colapsado: '#ef4444',
  propuesto: '#0066FF',
  no_construido: '#6b7280',
};

const RISK_COLORS: Record<string, string> = {
  bajo: '#22c55e',
  medio: '#f59e0b',
  alto: '#f97316',
  critico: '#ef4444',
};

const VULN_COLORS: Record<string, string> = {
  baja: '#22c55e',
  media: '#f59e0b',
  alta: '#f97316',
  critica: '#ef4444',
};

export default function MapView() {
  const [layers, setLayers] = useState<LayerConfig[]>([
    { id: 'rio', label: 'Río Salí', color: '#0066FF', visible: true },
    { id: 'puentes', label: 'Puentes', color: '#f97316', visible: true },
    { id: 'canales', label: 'Canales', color: '#2EB1FF', visible: true },
    { id: 'anegamiento', label: 'Puntos anegamiento', color: '#ef4444', visible: true },
    { id: 'monitoreo', label: 'Estaciones monitoreo', color: '#22c55e', visible: true },
    { id: 'equipamiento', label: 'Equipamiento crítico', color: '#F4DC00', visible: true },
    { id: 'barrios', label: 'Barrios vulnerables', color: '#a855f7', visible: true },
    { id: 'infraestructura', label: 'Infraestructura', color: '#6366f1', visible: false },
    { id: 'drenaje', label: 'Drenaje urbano', color: '#06b6d4', visible: true },
    { id: 'multitemporal', label: 'Cauce histórico (1944-2025)', color: '#60a5fa', visible: false },
  ]);

  const [layerPanelOpen, setLayerPanelOpen] = useState(true);
  const [selectedFeature, setSelectedFeature] = useState<CriticalPoint | Neighborhood | null>(null);
  const [detailPanelOpen, setDetailPanelOpen] = useState(false);

  const toggleLayer = (id: string) => {
    setLayers((prev) =>
      prev.map((l) => (l.id === id ? { ...l, visible: !l.visible } : l))
    );
  };

  const isVisible = (id: string) => layers.find((l) => l.id === id)?.visible ?? false;

  const filteredPoints = useMemo(() => {
    return criticalPoints.filter((cp) => {
      if (cp.tipo === 'puente' && !isVisible('puentes')) return false;
      if (cp.tipo === 'canal' || cp.tipo === 'descarga') {
        if (!isVisible('canales')) return false;
      }
      if (cp.tipo === 'punto_anegamiento' && !isVisible('anegamiento')) return false;
      if (cp.tipo === 'monitoreo' && !isVisible('monitoreo')) return false;
      if (cp.tipo === 'equipamiento' && !isVisible('equipamiento')) return false;
      if ((cp.tipo === 'drenaje' || cp.tipo === 'obstruccion' || cp.tipo === 'reja_captacion') && !isVisible('drenaje')) return false;
      if (cp.tipo === 'estrechamiento' && !isVisible('drenaje')) return false;
      return true;
    });
  }, [layers]);

  const handleFeatureClick = (feature: CriticalPoint | Neighborhood) => {
    setSelectedFeature(feature);
    setDetailPanelOpen(true);
  };

  return (
    <div className="animate-fade-in relative -m-6 flex h-[calc(100vh-64px)]">
      {/* Layer control panel */}
      <div
        className={`absolute left-4 top-4 z-[1000] transition-all duration-300 ${
          layerPanelOpen ? 'w-64' : 'w-10'
        }`}
      >
        <div className="rounded-xl border border-white/10 bg-surface-800/95 shadow-glow-lg backdrop-blur-sm">
          <button
            onClick={() => setLayerPanelOpen(!layerPanelOpen)}
            className="flex w-full items-center gap-2 rounded-t-xl px-3 py-2.5 text-sm font-medium text-white hover:bg-white/5"
          >
            <Layers size={16} className="text-brand-cyan" />
            {layerPanelOpen && <span>Capas</span>}
            {layerPanelOpen ? (
              <ChevronUp size={14} className="ml-auto text-gray-400" />
            ) : (
              <ChevronDown size={14} className="ml-auto text-gray-400" />
            )}
          </button>

          {layerPanelOpen && (
            <div className="border-t border-white/5 px-3 py-2">
              {layers.map((layer) => (
                <button
                  key={layer.id}
                  onClick={() => toggleLayer(layer.id)}
                  className="flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-xs text-gray-300 transition-colors hover:bg-white/5"
                >
                  {layer.visible ? (
                    <Eye size={13} className="text-brand-cyan" />
                  ) : (
                    <EyeOff size={13} className="text-gray-600" />
                  )}
                  <span
                    className="h-2.5 w-2.5 rounded-full"
                    style={{ backgroundColor: layer.visible ? layer.color : '#4b5563' }}
                  />
                  <span className={layer.visible ? 'text-gray-200' : 'text-gray-500'}>
                    {layer.label}
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Legend */}
        {layerPanelOpen && (
          <div className="mt-3 rounded-xl border border-white/10 bg-surface-800/95 p-3 shadow-glow backdrop-blur-sm">
            <p className="mb-2 text-[10px] font-semibold uppercase tracking-wider text-gray-500">
              Leyenda — Nivel de Riesgo
            </p>
            <div className="space-y-1">
              {Object.entries(RISK_COLORS).map(([label, color]) => (
                <div key={label} className="flex items-center gap-2 text-[10px] text-gray-400">
                  <span className="h-2 w-2 rounded-full" style={{ backgroundColor: color }} />
                  {label.charAt(0).toUpperCase() + label.slice(1)}
                </div>
              ))}
            </div>
            <p className="mb-2 mt-3 text-[10px] font-semibold uppercase tracking-wider text-gray-500">
              Referencias Hidráulicas
            </p>
            <div className="space-y-1 text-[10px] text-gray-400">
              <div>Capacidad cauce: <span className="font-mono text-yellow-400">{SYSTEM_CONSTANTS.rio_sali.capacidad_cauce_m3s} m³/s</span></div>
              <div>Umbral desborde: <span className="font-mono text-red-400">{SYSTEM_CONSTANTS.rio_sali.umbral_desborde_m3s} m³/s</span></div>
              <div>Ancho medio: <span className="font-mono text-gray-300">{SYSTEM_CONSTANTS.rio_sali.ancho_medio_m} m</span></div>
            </div>
          </div>
        )}
      </div>

      {/* Map */}
      <MapContainer
        center={MAP_CENTER}
        zoom={MAP_ZOOM}
        className="h-full w-full"
        zoomControl={true}
      >
        <TileLayer
          attribution='&copy; <a href="https://carto.com/">CARTO</a>'
          url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
        />

        {/* Río Salí */}
        {isVisible('rio') && (
          <Polyline
            positions={rioSaliCoordinates}
            pathOptions={{
              color: '#0066FF',
              weight: 4,
              opacity: 0.8,
              dashArray: undefined,
            }}
          >
            <MapTooltip sticky>
              <span className="text-xs font-medium">Río Salí — Tramo metropolitano</span>
            </MapTooltip>
          </Polyline>
        )}

        {/* Buffer visual del río (zona de riesgo) */}
        {isVisible('rio') && (
          <Polyline
            positions={rioSaliCoordinates}
            pathOptions={{
              color: '#0066FF',
              weight: 20,
              opacity: 0.08,
            }}
          />
        )}

        {/* Multitemporal channel traces (1944-2025) */}
        {isVisible('multitemporal') && multitemporalTraces.map((trace) => (
          <Polyline
            key={trace.id}
            positions={trace.coordinates}
            pathOptions={{
              color: MULTITEMPORAL_COLORS[trace.anio] || '#94a3b8',
              weight: trace.anio === 2025 ? 3 : trace.anio === 1944 ? 6 : 4,
              opacity: 0.6,
              dashArray: trace.anio < 2000 ? '8, 6' : undefined,
            }}
          >
            <MapTooltip sticky>
              <span className="text-xs font-medium">
                Cauce {trace.anio} ({trace.fuente}) — ~{trace.ancho_estimado_m}m ancho
              </span>
            </MapTooltip>
          </Polyline>
        ))}

        {/* Drainage infrastructure */}
        {isVisible('drenaje') && drainageInfrastructure.filter(d => d.lat_fin && d.lon_fin).map((d) => (
          <Polyline
            key={d.id}
            positions={[[d.lat, d.lon], [d.lat_fin!, d.lon_fin!]]}
            pathOptions={{
              color: DRAINAGE_COLORS[d.estado] || '#6b7280',
              weight: d.estado === 'propuesto' ? 3 : 2,
              opacity: 0.7,
              dashArray: d.estado === 'propuesto' ? '10, 5' : d.estado === 'colapsado' ? '4, 4' : undefined,
            }}
          >
            <MapTooltip sticky>
              <span className="text-xs">
                {d.nombre} — {d.estado.toUpperCase()}
                {d.capacidad_m3s ? ` — ${d.capacidad_m3s} m³/s` : ''}
              </span>
            </MapTooltip>
          </Polyline>
        ))}

        {/* Drainage point features (without line geometry) */}
        {isVisible('drenaje') && drainageInfrastructure.filter(d => !d.lat_fin).map((d) => (
          <CircleMarker
            key={d.id}
            center={[d.lat, d.lon]}
            radius={d.estado === 'propuesto' ? 8 : 6}
            pathOptions={{
              color: DRAINAGE_COLORS[d.estado] || '#6b7280',
              fillColor: DRAINAGE_COLORS[d.estado] || '#6b7280',
              fillOpacity: d.estado === 'propuesto' ? 0.3 : 0.6,
              weight: 2,
              dashArray: d.estado === 'propuesto' ? '4, 3' : undefined,
            }}
          >
            <Popup>
              <div className="text-xs max-w-xs">
                <p className="font-bold">{d.nombre}</p>
                <p className="text-gray-600 mt-1">{d.descripcion}</p>
                <p className="mt-1"><span className="font-medium">Estado:</span> {d.estado}</p>
                {d.problemas && d.problemas.length > 0 && (
                  <ul className="mt-1 list-disc pl-3">
                    {d.problemas.slice(0, 3).map((p, i) => (
                      <li key={i} className="text-red-600">{p}</li>
                    ))}
                  </ul>
                )}
              </div>
            </Popup>
          </CircleMarker>
        ))}

        {/* Critical points */}
        {filteredPoints.map((cp) => (
          <CircleMarker
            key={cp.id}
            center={[cp.lat, cp.lon]}
            radius={cp.tipo === 'monitoreo' ? 6 : cp.riesgo === 'critico' ? 9 : 7}
            pathOptions={{
              color: POINT_COLORS[cp.tipo] || '#fff',
              fillColor: RISK_COLORS[cp.riesgo] || '#fff',
              fillOpacity: 0.8,
              weight: 2,
            }}
            eventHandlers={{
              click: () => handleFeatureClick(cp),
            }}
          >
            <Popup>
              <div className="min-w-[200px]">
                <p className="text-sm font-semibold">{cp.nombre}</p>
                <p className="mt-1 text-xs text-gray-400">{cp.tipo.replace(/_/g, ' ')}</p>
                <p className="mt-2 text-xs">{cp.descripcion}</p>
                {cp.capacidad_m3s && (
                  <p className="mt-1 text-xs text-cyan-400">
                    Capacidad: {cp.capacidad_m3s} m³/s
                  </p>
                )}
                {cp.observaciones && (
                  <p className="mt-2 text-[10px] italic text-gray-500">{cp.observaciones}</p>
                )}
              </div>
            </Popup>
            <MapTooltip>
              <span className="text-[10px]">{cp.nombre}</span>
            </MapTooltip>
          </CircleMarker>
        ))}

        {/* Barrios vulnerables */}
        {isVisible('barrios') &&
          neighborhoods.map((n) => {
            // Approximate positions for rendering (without real polygon geometry)
            const baseLat =
              n.municipio === 'SMT'
                ? -26.83
                : n.municipio === 'BRS'
                ? -26.825
                : -26.815;
            const baseLon =
              n.margen === 'derecha' ? -65.19 : -65.16;
            const offset = neighborhoods.indexOf(n) * 0.003;

            return (
              <CircleMarker
                key={n.id}
                center={[baseLat + offset * 0.5, baseLon + (Math.random() - 0.5) * 0.015]}
                radius={Math.min(Math.max(n.familias_estimadas / 200, 5), 18)}
                pathOptions={{
                  color: VULN_COLORS[n.vulnerabilidad],
                  fillColor: VULN_COLORS[n.vulnerabilidad],
                  fillOpacity: 0.3,
                  weight: 1.5,
                }}
                eventHandlers={{
                  click: () => handleFeatureClick(n as any),
                }}
              >
                <Popup>
                  <div className="min-w-[220px]">
                    <p className="text-sm font-semibold">{n.nombre}</p>
                    <p className="text-xs text-gray-400">
                      {n.municipio} — Margen {n.margen}
                    </p>
                    <div className="mt-2 space-y-1 text-xs">
                      <p>Familias: <strong>{n.familias_estimadas.toLocaleString()}</strong></p>
                      <p>Personas: <strong>~{n.personas_estimadas.toLocaleString()}</strong></p>
                      <p>
                        Vulnerabilidad:{' '}
                        <span style={{ color: VULN_COLORS[n.vulnerabilidad] }}>
                          {n.vulnerabilidad.toUpperCase()}
                        </span>
                      </p>
                      {n.en_planicie_inundacion && (
                        <p className="text-red-400">⚠ En planicie de inundación</p>
                      )}
                      {n.renabap && <p className="text-yellow-400">RENABAP registrado</p>}
                    </div>
                    {n.observaciones && (
                      <p className="mt-2 text-[10px] italic text-gray-500">{n.observaciones}</p>
                    )}
                  </div>
                </Popup>
                <MapTooltip>
                  <span className="text-[10px]">
                    {n.nombre} ({n.familias_estimadas} fam.)
                  </span>
                </MapTooltip>
              </CircleMarker>
            );
          })}
      </MapContainer>

      {/* Detail panel */}
      {detailPanelOpen && selectedFeature && (
        <div className="absolute right-4 top-4 z-[1000] w-80 animate-slide-in-right rounded-xl border border-white/10 bg-surface-800/95 shadow-glow-lg backdrop-blur-sm">
          <div className="flex items-center justify-between border-b border-white/5 px-4 py-3">
            <h4 className="text-sm font-semibold text-white">Detalle</h4>
            <button
              onClick={() => setDetailPanelOpen(false)}
              className="text-gray-400 hover:text-white"
            >
              <X size={16} />
            </button>
          </div>
          <div className="p-4">
            <h5 className="text-base font-semibold text-white">
              {'nombre' in selectedFeature ? selectedFeature.nombre : ''}
            </h5>

            {'tipo' in selectedFeature && 'riesgo' in selectedFeature && (
              <>
                <p className="mt-1 text-xs text-gray-400">
                  {(selectedFeature as CriticalPoint).tipo.replace(/_/g, ' ')}
                </p>
                <div className="mt-3 space-y-2 text-xs">
                  <p className="text-gray-300">
                    {(selectedFeature as CriticalPoint).descripcion}
                  </p>
                  <div className="flex items-center gap-2">
                    <span className="text-gray-500">Riesgo:</span>
                    <span
                      className="font-semibold"
                      style={{
                        color:
                          RISK_COLORS[
                            (selectedFeature as CriticalPoint).riesgo
                          ],
                      }}
                    >
                      {(selectedFeature as CriticalPoint).riesgo.toUpperCase()}
                    </span>
                  </div>
                  {(selectedFeature as CriticalPoint).capacidad_m3s && (
                    <p>
                      <span className="text-gray-500">Capacidad:</span>{' '}
                      <span className="font-mono text-brand-cyan">
                        {(selectedFeature as CriticalPoint).capacidad_m3s} m³/s
                      </span>
                    </p>
                  )}
                </div>
                {(selectedFeature as CriticalPoint).observaciones && (
                  <p className="mt-3 rounded-lg border border-white/5 bg-surface-700/50 p-2 text-[11px] italic text-gray-400">
                    {(selectedFeature as CriticalPoint).observaciones}
                  </p>
                )}
                <div className="mt-3">
                  <UncertaintyBadge
                    level={(selectedFeature as CriticalPoint).certainty}
                    size="md"
                  />
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
