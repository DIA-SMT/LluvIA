import { useState } from 'react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  Legend,
  ScatterChart,
  Scatter,
  ZAxis,
} from 'recharts';
import { Calendar, TrendingUp, Layers, GitCompare, AlertTriangle } from 'lucide-react';
import UncertaintyBadge from '../common/UncertaintyBadge';
import {
  rainfallEvents,
  historicalFloodZones,
  hydrologicalMeasurements,
  SYSTEM_CONSTANTS,
} from '../../data/mockData';

export default function HistoricalView() {
  const [selectedPeriod, setSelectedPeriod] = useState<'7d' | '30d' | '1y' | 'all'>('all');
  const [compareMode, setCompareMode] = useState(false);

  // Chart data for rainfall events
  const rainfallChartData = rainfallEvents
    .sort((a, b) => a.fecha.localeCompare(b.fecha))
    .map((r) => ({
      fecha: r.fecha,
      acumulado: r.acumulado_mm,
      intensidad: r.intensidad_max_mm_h,
      duracion: r.duracion_horas,
      estacion: r.estacion,
    }));

  // Scatter data: lluvia vs familias afectadas
  const correlationData = historicalFloodZones.map((fz) => {
    const matchingRain = rainfallEvents.find(
      (r) => Math.abs(new Date(r.fecha).getTime() - new Date(fz.fecha_evento).getTime()) < 7 * 24 * 3600 * 1000
    );
    return {
      lluvia: matchingRain?.acumulado_mm || 0,
      familias: fz.familias_afectadas || 0,
      nombre: fz.nombre,
      profundidad: (fz.profundidad_estimada_m || 0.5) * 100,
    };
  });

  // Timeline data
  const timelineData = [
    ...historicalFloodZones.map((fz) => ({
      fecha: fz.fecha_evento,
      tipo: 'inundacion',
      nombre: fz.nombre,
      detalle: `${fz.familias_afectadas || '?'} familias — ${fz.tipo.replace(/_/g, ' ')}`,
      color: '#ef4444',
    })),
    ...rainfallEvents
      .filter((r) => r.acumulado_mm > 80)
      .map((r) => ({
        fecha: r.fecha,
        tipo: 'lluvia_intensa',
        nombre: `Lluvia intensa: ${r.acumulado_mm}mm`,
        detalle: `${r.duracion_horas}h en ${r.estacion}`,
        color: '#2EB1FF',
      })),
  ].sort((a, b) => b.fecha.localeCompare(a.fecha));

  return (
    <div className="animate-fade-in space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-white">Análisis Histórico</h2>
          <p className="mt-1 text-sm text-gray-400">
            Comparación de eventos, tendencias y patrones hidrológicos.
          </p>
        </div>
        <div className="flex items-center gap-2">
          {(['7d', '30d', '1y', 'all'] as const).map((p) => (
            <button
              key={p}
              onClick={() => setSelectedPeriod(p)}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                selectedPeriod === p
                  ? 'bg-brand-blue/20 text-brand-cyan'
                  : 'text-gray-500 hover:text-gray-300'
              }`}
            >
              {p === '7d' ? '7 días' : p === '30d' ? '30 días' : p === '1y' ? '1 año' : 'Todo'}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        {/* Rainfall comparison */}
        <div className="card-glow p-5">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="flex items-center gap-2 text-sm font-semibold text-white">
              <Calendar size={16} className="text-brand-cyan" />
              Eventos de Lluvia — Histórico
            </h3>
            <UncertaintyBadge level="dato_historico" size="sm" />
          </div>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={rainfallChartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
              <XAxis dataKey="fecha" tick={{ fontSize: 10 }} />
              <YAxis tick={{ fontSize: 10 }} />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#151d30',
                  border: '1px solid rgba(46,177,255,0.3)',
                  borderRadius: 8,
                  fontSize: 12,
                }}
              />
              <Bar dataKey="acumulado" fill="#2EB1FF" name="Acumulado (mm)" radius={[3, 3, 0, 0]} />
              <Bar dataKey="intensidad" fill="#0066FF" name="Intensidad máx (mm/h)" radius={[3, 3, 0, 0]} opacity={0.6} />
              <Legend />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Correlation scatter */}
        <div className="card-glow p-5">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="flex items-center gap-2 text-sm font-semibold text-white">
              <TrendingUp size={16} className="text-brand-yellow" />
              Correlación Lluvia ↔ Familias Afectadas
            </h3>
            <UncertaintyBadge level="inferencia_tecnica" size="sm" />
          </div>
          <ResponsiveContainer width="100%" height={250}>
            <ScatterChart>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
              <XAxis type="number" dataKey="lluvia" name="Lluvia (mm)" tick={{ fontSize: 10 }} />
              <YAxis type="number" dataKey="familias" name="Familias" tick={{ fontSize: 10 }} />
              <ZAxis type="number" dataKey="profundidad" range={[40, 200]} />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#151d30',
                  border: '1px solid rgba(46,177,255,0.3)',
                  borderRadius: 8,
                  fontSize: 12,
                }}
                formatter={(value: any, name: string) => [value, name]}
              />
              <Scatter data={correlationData} fill="#F4DC00" opacity={0.8} />
            </ScatterChart>
          </ResponsiveContainer>
          <p className="mt-2 text-[10px] italic text-gray-500">
            El tamaño del punto refleja profundidad estimada. Correlación exploratoria — no implica causalidad directa.
          </p>
        </div>
      </div>

      {/* Zonas inundadas históricas */}
      <div className="card-glow p-5">
        <div className="mb-4 flex items-center justify-between">
          <h3 className="flex items-center gap-2 text-sm font-semibold text-white">
            <Layers size={16} className="text-red-400" />
            Zonas Inundadas — Registro Histórico
          </h3>
          <UncertaintyBadge level="dato_historico" size="sm" />
        </div>
        <div className="space-y-3">
          {historicalFloodZones.map((fz) => (
            <div
              key={fz.id}
              className="flex items-start gap-4 rounded-lg border border-white/5 bg-surface-600/50 p-4"
            >
              <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-lg bg-red-500/10">
                <AlertTriangle size={18} className="text-red-400" />
              </div>
              <div className="flex-1">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-sm font-medium text-white">{fz.nombre}</p>
                    <p className="text-xs text-gray-500">{fz.fecha_evento} — {fz.tipo.replace(/_/g, ' ')}</p>
                  </div>
                  <UncertaintyBadge level={fz.certainty} size="sm" showTooltip={false} />
                </div>
                <div className="mt-2 flex flex-wrap gap-4 text-xs">
                  {fz.profundidad_estimada_m && (
                    <span className="text-gray-400">
                      Profundidad: <span className="font-mono text-brand-cyan">{fz.profundidad_estimada_m}m</span>
                    </span>
                  )}
                  {fz.duracion_horas && (
                    <span className="text-gray-400">
                      Duración: <span className="font-mono text-gray-300">{fz.duracion_horas}h</span>
                    </span>
                  )}
                  {fz.familias_afectadas && (
                    <span className="text-gray-400">
                      Familias: <span className="font-mono text-brand-yellow">{fz.familias_afectadas}</span>
                    </span>
                  )}
                </div>
                {fz.observaciones && (
                  <p className="mt-2 text-[11px] text-gray-500">{fz.observaciones}</p>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Timeline */}
      <div className="card-glow p-5">
        <h3 className="mb-4 flex items-center gap-2 text-sm font-semibold text-white">
          <GitCompare size={16} className="text-brand-cyan" />
          Línea de Tiempo de Eventos
        </h3>
        <div className="relative space-y-0">
          <div className="absolute left-[18px] top-0 bottom-0 w-px bg-white/10" />
          {timelineData.map((event, i) => (
            <div key={i} className="relative flex items-start gap-4 py-3">
              <div
                className="relative z-10 mt-0.5 h-3.5 w-3.5 flex-shrink-0 rounded-full border-2"
                style={{ borderColor: event.color, backgroundColor: `${event.color}30` }}
              />
              <div>
                <p className="text-xs font-medium text-gray-200">{event.nombre}</p>
                <p className="text-[10px] text-gray-500">
                  {event.fecha} — {event.detalle}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Pattern detection note */}
      <div className="rounded-xl border border-brand-yellow/20 bg-brand-yellow/5 p-4">
        <p className="flex items-center gap-2 text-sm font-medium text-brand-yellow">
          <AlertTriangle size={16} />
          Nota metodológica
        </p>
        <p className="mt-2 text-xs text-gray-400">
          Los patrones mostrados son exploratorios. La relación entre lluvia acumulada y afectación territorial
          depende de múltiples variables no lineales (saturación previa, intensidad horaria, estado del drenaje,
          maniobras del dique, aportes de cuencas intermedias). No deben interpretarse como modelos predictivos
          calibrados. Se requiere integración con modelo hidráulico 2D para validar correlaciones.
        </p>
      </div>
    </div>
  );
}
