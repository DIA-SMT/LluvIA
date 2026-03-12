import { useState } from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line,
  ReferenceLine,
  Legend,
  Cell,
} from 'recharts';
import {
  Clock,
  TrendingDown,
  AlertTriangle,
  Layers,
  Eye,
  Image as ImageIcon,
  MapPin,
  Ruler,
  ArrowDown,
  ArrowRight,
  Info,
} from 'lucide-react';
import UncertaintyBadge from '../common/UncertaintyBadge';
import ImageViewer from '../common/ImageViewer';
import { multitemporalTraces, technicalNotes, SYSTEM_CONSTANTS } from '../../data/mockData';
import { multitemporalImages } from '../../data/imageRegistry';

const YEAR_COLORS: Record<number, string> = {
  1944: '#1e3a5f',
  1968: '#2563eb',
  2000: '#60a5fa',
  2013: '#93c5fd',
  2025: '#ffffff',
};

const FUENTE_LABELS: Record<string, string> = {
  lidar: 'LiDAR',
  satelital: 'Imagen satelital',
  mosaico_aereo: 'Mosaico aéreo',
  cartografia: 'Cartografía',
};

export default function MultitemporalPanel() {
  const [selectedYear, setSelectedYear] = useState<number | null>(null);
  const [viewerOpen, setViewerOpen] = useState(false);

  const viewerImages = multitemporalImages.images.map((img) => ({
    src: img.src,
    title: img.title,
    description: img.description,
  }));

  // Sort by year
  const sorted = [...multitemporalTraces].sort((a, b) => a.anio - b.anio);

  // Width chart data
  const widthData = sorted.map((t) => ({
    anio: t.anio.toString(),
    ancho: t.ancho_estimado_m || 0,
    color: YEAR_COLORS[t.anio] || '#94a3b8',
  }));

  // Width reduction trend (line chart)
  const trendData = sorted.map((t) => ({
    anio: t.anio,
    ancho: t.ancho_estimado_m || 0,
  }));

  // Calculated stats
  const oldest = sorted[0];
  const newest = sorted[sorted.length - 1];
  const widthReduction = (oldest?.ancho_estimado_m || 0) - (newest?.ancho_estimado_m || 0);
  const widthReductionPct = oldest?.ancho_estimado_m
    ? ((widthReduction / oldest.ancho_estimado_m) * 100).toFixed(0)
    : '–';
  const years = (newest?.anio || 0) - (oldest?.anio || 0);
  const reductionPerDecade = years > 0
    ? ((widthReduction / years) * 10).toFixed(1)
    : '–';

  // Multitemporal note
  const mtNote = technicalNotes.find((n) => n.id === 'tn6');

  // Current channel width
  const currentWidth = SYSTEM_CONSTANTS.rio_sali.ancho_medio_m;

  return (
    <div className="animate-fade-in space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-white">Análisis Multitemporal del Cauce</h2>
          <p className="mt-1 text-sm text-gray-400">
            Evolución del Río Salí desde 1944. Migración del cauce y reducción del ancho por urbanización.
          </p>
        </div>
        <UncertaintyBadge level="dato_historico" size="md" />
      </div>

      {/* Key metrics */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="card-glow p-4">
          <div className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-cyan/10">
              <Clock size={18} className="text-brand-cyan" />
            </div>
            <span className="text-xs font-medium uppercase tracking-wider text-gray-400">Período</span>
          </div>
          <p className="mt-3 text-2xl font-bold text-white">{years}</p>
          <p className="mt-1 text-xs text-gray-500">años de análisis ({oldest?.anio}–{newest?.anio})</p>
        </div>

        <div className="card-glow p-4">
          <div className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-red-500/10">
              <TrendingDown size={18} className="text-red-400" />
            </div>
            <span className="text-xs font-medium uppercase tracking-wider text-gray-400">Reducción</span>
          </div>
          <p className="mt-3 text-2xl font-bold text-red-400">–{widthReduction}m</p>
          <p className="mt-1 text-xs text-gray-500">{widthReductionPct}% del ancho original</p>
        </div>

        <div className="card-glow p-4">
          <div className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-yellow-500/10">
              <ArrowDown size={18} className="text-yellow-400" />
            </div>
            <span className="text-xs font-medium uppercase tracking-wider text-gray-400">Tasa</span>
          </div>
          <p className="mt-3 text-2xl font-bold text-yellow-400">–{reductionPerDecade}m</p>
          <p className="mt-1 text-xs text-gray-500">por década</p>
        </div>

        <div className="card-glow p-4">
          <div className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-500/10">
              <Ruler size={18} className="text-blue-400" />
            </div>
            <span className="text-xs font-medium uppercase tracking-wider text-gray-400">Ancho actual</span>
          </div>
          <p className="mt-3 text-2xl font-bold text-blue-400">{currentWidth}m</p>
          <p className="mt-1 text-xs text-gray-500">ancho medio actual</p>
        </div>
      </div>

      {/* Critical warning banner */}
      <div className="relative overflow-hidden rounded-xl border border-red-500/30 bg-gradient-to-r from-red-500/10 via-red-500/5 to-transparent p-5">
        <div className="absolute -right-4 -top-4 h-24 w-24 rounded-full bg-red-500/5" />
        <div className="relative flex items-start gap-3">
          <AlertTriangle size={22} className="mt-0.5 flex-shrink-0 text-red-400" />
          <div>
            <p className="text-sm font-bold text-red-400">
              Donde el río estuvo, puede volver.
            </p>
            <p className="mt-2 text-xs leading-relaxed text-gray-300">
              Barrios como Las Piedritas están construidos sobre lo que era el cauce activo en 1944.
              La reducción de ~200m a ~75m no significa que el río haya "desaparecido" de esas zonas — la
              planicie de inundación mantiene su morfología geológica. En eventos extremos, el cauce
              puede recuperar su ancho histórico.
            </p>
            <div className="mt-3 flex items-center gap-3">
              <UncertaintyBadge level="dato_historico" size="sm" />
              <button
                onClick={() => setViewerOpen(true)}
                className="flex items-center gap-1.5 rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-1.5 text-[11px] font-semibold text-red-400 transition-all hover:bg-red-500/20"
              >
                <Eye size={12} />
                Ver mapa multitemporal original
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Charts row */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        {/* Width by year - bar chart */}
        <div className="card-glow p-5">
          <h3 className="mb-4 flex items-center gap-2 text-sm font-semibold text-white">
            <Ruler size={16} className="text-brand-cyan" />
            Ancho Estimado del Cauce por Año
          </h3>
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={widthData}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
              <XAxis dataKey="anio" tick={{ fontSize: 12 }} />
              <YAxis tick={{ fontSize: 10 }} domain={[0, 220]} />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#151d30',
                  border: '1px solid rgba(46,177,255,0.3)',
                  borderRadius: 8,
                  fontSize: 12,
                }}
                formatter={(value: any) => [`${value} m`, 'Ancho estimado']}
              />
              <ReferenceLine
                y={currentWidth}
                stroke="#ef4444"
                strokeDasharray="4 4"
                label={{ value: `${currentWidth}m actual`, fill: '#ef4444', fontSize: 10, position: 'right' }}
              />
              <Bar dataKey="ancho" name="Ancho (m)" radius={[4, 4, 0, 0]}>
                {widthData.map((entry, i) => (
                  <Cell key={i} fill={entry.color} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Trend line */}
        <div className="card-glow p-5">
          <h3 className="mb-4 flex items-center gap-2 text-sm font-semibold text-white">
            <TrendingDown size={16} className="text-red-400" />
            Tendencia de Estrechamiento
          </h3>
          <ResponsiveContainer width="100%" height={260}>
            <LineChart data={trendData}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
              <XAxis dataKey="anio" tick={{ fontSize: 12 }} type="number" domain={[1940, 2030]} />
              <YAxis tick={{ fontSize: 10 }} domain={[0, 220]} />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#151d30',
                  border: '1px solid rgba(46,177,255,0.3)',
                  borderRadius: 8,
                  fontSize: 12,
                }}
                formatter={(value: any) => [`${value} m`, 'Ancho estimado']}
              />
              <ReferenceLine
                y={currentWidth}
                stroke="#ef4444"
                strokeDasharray="4 4"
                label={{ value: 'Ancho actual', fill: '#ef4444', fontSize: 10 }}
              />
              <Line
                type="monotone"
                dataKey="ancho"
                stroke="#2EB1FF"
                strokeWidth={3}
                dot={{ fill: '#2EB1FF', r: 6, strokeWidth: 2, stroke: '#0a0e1a' }}
                activeDot={{ r: 8, fill: '#F4DC00' }}
                name="Ancho (m)"
              />
            </LineChart>
          </ResponsiveContainer>
          <p className="mt-2 text-center text-[10px] italic text-gray-500">
            Reducción continua: de {oldest?.ancho_estimado_m}m ({oldest?.anio}) a {newest?.ancho_estimado_m}m ({newest?.anio})
          </p>
        </div>
      </div>

      {/* Visual timeline */}
      <div className="card-glow p-5">
        <h3 className="mb-4 flex items-center gap-2 text-sm font-semibold text-white">
          <Layers size={16} className="text-brand-cyan" />
          Trazados Históricos del Cauce
        </h3>

        {/* Year selector */}
        <div className="mb-4 flex items-center gap-2">
          <button
            onClick={() => setSelectedYear(null)}
            className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
              !selectedYear ? 'bg-brand-blue/20 text-brand-cyan' : 'text-gray-500 hover:text-gray-300'
            }`}
          >
            Todos
          </button>
          {sorted.map((t) => (
            <button
              key={t.anio}
              onClick={() => setSelectedYear(selectedYear === t.anio ? null : t.anio)}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors`}
              style={
                selectedYear === t.anio
                  ? { backgroundColor: `${YEAR_COLORS[t.anio]}25`, color: YEAR_COLORS[t.anio] === '#ffffff' ? '#e5e7eb' : YEAR_COLORS[t.anio] }
                  : {}
              }
            >
              {t.anio}
            </button>
          ))}
        </div>

        {/* Timeline entries */}
        <div className="relative space-y-0">
          <div className="absolute left-[22px] top-0 bottom-0 w-px bg-white/10" />
          {sorted
            .filter((t) => !selectedYear || t.anio === selectedYear)
            .map((trace, i) => {
              const color = YEAR_COLORS[trace.anio] || '#94a3b8';
              const isSelected = selectedYear === trace.anio;

              return (
                <div
                  key={trace.id}
                  className={`relative flex items-start gap-4 rounded-lg py-4 px-2 transition-colors ${
                    isSelected ? 'bg-white/[0.03]' : ''
                  }`}
                >
                  {/* Year dot */}
                  <div className="relative z-10 flex flex-col items-center">
                    <div
                      className="h-5 w-5 rounded-full border-2"
                      style={{
                        borderColor: color,
                        backgroundColor: `${color}30`,
                        boxShadow: `0 0 10px ${color}40`,
                      }}
                    />
                  </div>

                  {/* Content */}
                  <div className="flex-1">
                    <div className="flex items-start justify-between">
                      <div>
                        <p className="flex items-center gap-2 text-base font-bold" style={{ color }}>
                          {trace.anio}
                          {trace.anio === 2025 && (
                            <span className="rounded-full bg-brand-cyan/20 px-2 py-0.5 text-[10px] font-medium text-brand-cyan">
                              ACTUAL
                            </span>
                          )}
                        </p>
                        <p className="mt-0.5 text-xs text-gray-500">
                          {FUENTE_LABELS[trace.fuente] || trace.fuente}
                        </p>
                      </div>
                      <UncertaintyBadge level={trace.certainty} size="sm" showTooltip={false} />
                    </div>

                    {/* Width visualization */}
                    <div className="mt-3">
                      <div className="flex items-center gap-2">
                        <Ruler size={12} className="text-gray-500" />
                        <span className="text-sm font-mono" style={{ color }}>
                          ~{trace.ancho_estimado_m}m
                        </span>
                        <span className="text-xs text-gray-500">ancho estimado</span>
                      </div>
                      {/* Visual width bar */}
                      <div className="mt-2 relative h-6 w-full rounded-lg bg-surface-500/50 overflow-hidden">
                        <div
                          className="absolute inset-y-0 left-0 rounded-lg transition-all duration-500"
                          style={{
                            width: `${Math.min(((trace.ancho_estimado_m || 0) / 220) * 100, 100)}%`,
                            backgroundColor: `${color}40`,
                            borderRight: `2px solid ${color}`,
                          }}
                        />
                        <div className="absolute inset-0 flex items-center px-3">
                          <span className="text-[10px] font-mono text-gray-400">
                            {trace.ancho_estimado_m}m
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Comparison arrows */}
                    {i > 0 && !selectedYear && (
                      <div className="mt-2 flex items-center gap-1 text-[10px] text-gray-500">
                        <ArrowDown size={10} className="text-red-400" />
                        <span>
                          –{(sorted[i - 1].ancho_estimado_m || 0) - (trace.ancho_estimado_m || 0)}m respecto a {sorted[i - 1].anio}
                        </span>
                      </div>
                    )}

                    {trace.observaciones && (
                      <p className="mt-2 text-[11px] text-gray-500 italic">{trace.observaciones}</p>
                    )}
                  </div>
                </div>
              );
            })}
        </div>
      </div>

      {/* Width comparison visual */}
      <div className="card-glow p-5">
        <h3 className="mb-4 text-sm font-semibold text-white">Comparación Visual de Sección</h3>
        <div className="flex flex-col items-center gap-6">
          {/* 1944 */}
          <div className="text-center w-full max-w-xl">
            <p className="mb-2 text-xs font-semibold text-gray-400">1944 — Cauce natural</p>
            <div className="relative mx-auto flex items-end justify-center gap-0.5" style={{ height: 40 }}>
              <div className="flex-1 rounded-t bg-amber-800/30 border-t border-amber-700/30" style={{ height: 12 }} />
              <div className="relative rounded-b-lg bg-blue-500/20 border border-blue-500/30" style={{ width: '80%', height: 40 }}>
                <span className="absolute inset-0 flex items-center justify-center text-[10px] font-mono text-blue-400">
                  ~200m
                </span>
              </div>
              <div className="flex-1 rounded-t bg-amber-800/30 border-t border-amber-700/30" style={{ height: 12 }} />
            </div>
          </div>
          <ArrowDown size={16} className="text-gray-600" />
          {/* 2025 */}
          <div className="text-center w-full max-w-xl">
            <p className="mb-2 text-xs font-semibold text-gray-400">2025 — Cauce confinado por urbanización</p>
            <div className="relative mx-auto flex items-end justify-center gap-0.5" style={{ height: 40 }}>
              <div className="flex-1 rounded-t bg-gray-700/40 border-t border-gray-600/30 relative" style={{ height: 30 }}>
                <span className="absolute inset-0 flex items-center justify-center text-[8px] text-gray-500">urbanización</span>
              </div>
              <div className="relative rounded-b-lg bg-blue-500/20 border border-blue-500/30" style={{ width: '30%', height: 40 }}>
                <span className="absolute inset-0 flex items-center justify-center text-[10px] font-mono text-blue-400">
                  ~75m
                </span>
              </div>
              <div className="flex-1 rounded-t bg-gray-700/40 border-t border-gray-600/30 relative" style={{ height: 30 }}>
                <span className="absolute inset-0 flex items-center justify-center text-[8px] text-gray-500">urbanización</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Multitemporal note */}
      {mtNote && (
        <div className="rounded-xl border border-red-500/20 bg-red-500/5 p-4">
          <p className="flex items-center gap-2 text-sm font-medium text-red-400">
            <AlertTriangle size={16} />
            Riesgo geomorfológico
          </p>
          <p className="mt-2 text-xs text-gray-400">
            {mtNote.contenido}
          </p>
        </div>
      )}

      {/* View original map button */}
      <div className="flex justify-center">
        <button
          onClick={() => setViewerOpen(true)}
          className="flex items-center gap-2 rounded-xl border border-brand-cyan/30 bg-brand-cyan/10 px-6 py-3 text-sm font-semibold text-brand-cyan transition-all hover:bg-brand-cyan/20 hover:shadow-glow"
        >
          <ImageIcon size={16} />
          Ver mapa multitemporal original (Comité Emergencias Hídricas)
        </button>
      </div>

      {/* Methodology note */}
      <div className="rounded-xl border border-brand-cyan/20 bg-brand-cyan/5 p-4">
        <p className="flex items-center gap-2 text-sm font-medium text-brand-cyan">
          <Info size={16} />
          Metodología
        </p>
        <p className="mt-2 text-xs text-gray-400">
          Los trazados se obtuvieron de mosaicos aéreos (1944, 1968, 2000), imagen satelital (2013) y
          relevamiento LiDAR (2025). Los anchos son estimaciones del lecho mayor visible en cada fuente.
          La superposición de trazados en el mapa permite visualizar la migración lateral del cauce
          y la ocupación progresiva de la planicie de inundación por asentamientos humanos.
          Active la capa "Cauce histórico (1944-2025)" en el módulo Mapa para verlos superpuestos.
        </p>
      </div>

      {/* Image Viewer Modal */}
      <ImageViewer
        images={viewerImages}
        initialIndex={0}
        isOpen={viewerOpen}
        onClose={() => setViewerOpen(false)}
      />
    </div>
  );
}
