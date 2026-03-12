import { useState } from 'react';
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Legend,
} from 'recharts';
import {
  Droplets,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  Construction,
  CircleDashed,
  ChevronDown,
  ChevronUp,
  MapPin,
  Wrench,
  ArrowRight,
  FileWarning,
} from 'lucide-react';
import UncertaintyBadge from '../common/UncertaintyBadge';
import ImageViewer from '../common/ImageViewer';
import { drainageInfrastructure, technicalNotes } from '../../data/mockData';
import { drainageImages, getImagesByTag } from '../../data/imageRegistry';
import type { DrainageInfrastructure } from '../../types';

const STATUS_CONFIG: Record<string, { label: string; color: string; icon: any; bg: string }> = {
  operativo: { label: 'Operativo', color: '#22c55e', icon: CheckCircle2, bg: 'rgba(34,197,94,0.12)' },
  deteriorado: { label: 'Deteriorado', color: '#f59e0b', icon: AlertTriangle, bg: 'rgba(245,158,11,0.12)' },
  colapsado: { label: 'Colapsado', color: '#ef4444', icon: XCircle, bg: 'rgba(239,68,68,0.12)' },
  propuesto: { label: 'Propuesto', color: '#0066FF', icon: Construction, bg: 'rgba(0,102,255,0.12)' },
  no_construido: { label: 'No construido', color: '#6b7280', icon: CircleDashed, bg: 'rgba(107,114,128,0.12)' },
};

const TIPO_LABELS: Record<string, string> = {
  colector: 'Colector',
  canal_abierto: 'Canal abierto',
  entubamiento: 'Entubamiento',
  reja_captacion: 'Reja de captación',
  espacio_laminacion: 'Espacio de laminación',
  laguna: 'Laguna',
};

export default function DrainagePanel() {
  const [expandedItem, setExpandedItem] = useState<string | null>(null);
  const [filterStatus, setFilterStatus] = useState<string | null>(null);
  const [viewerOpen, setViewerOpen] = useState(false);
  const [viewerImages, setViewerImages] = useState<{ src: string; title: string; description?: string }[]>([]);
  const [viewerIndex, setViewerIndex] = useState(0);

  function openViewerForItem(itemId: string) {
    const imgs = getImagesByTag(itemId);
    if (imgs.length > 0) {
      setViewerImages(imgs.map((img) => ({ src: img.src, title: img.title, description: img.description })));
      setViewerIndex(0);
      setViewerOpen(true);
    }
  }

  function openFullReport() {
    setViewerImages(drainageImages.images.map((img) => ({ src: img.src, title: img.title, description: img.description })));
    setViewerIndex(0);
    setViewerOpen(true);
  }

  // Stats
  const total = drainageInfrastructure.length;
  const byStatus = drainageInfrastructure.reduce(
    (acc, d) => {
      acc[d.estado] = (acc[d.estado] || 0) + 1;
      return acc;
    },
    {} as Record<string, number>
  );

  const totalProblems = drainageInfrastructure.reduce(
    (sum, d) => sum + (d.problemas?.length || 0),
    0
  );

  const totalCapacity = drainageInfrastructure
    .filter((d) => d.capacidad_m3s && d.estado !== 'colapsado')
    .reduce((sum, d) => sum + (d.capacidad_m3s || 0), 0);

  // Chart data
  const pieData = Object.entries(byStatus).map(([estado, count]) => ({
    name: STATUS_CONFIG[estado]?.label || estado,
    value: count,
    color: STATUS_CONFIG[estado]?.color || '#6b7280',
  }));

  const capacityData = drainageInfrastructure
    .filter((d) => d.capacidad_m3s)
    .map((d) => ({
      nombre: d.nombre.length > 25 ? d.nombre.slice(0, 22) + '...' : d.nombre,
      capacidad: d.capacidad_m3s,
      estado: d.estado,
      color: STATUS_CONFIG[d.estado]?.color || '#6b7280',
    }));

  // Filter
  const filtered = filterStatus
    ? drainageInfrastructure.filter((d) => d.estado === filterStatus)
    : drainageInfrastructure;

  // Ing. Bravo note
  const bravoNote = technicalNotes.find((n) => n.id === 'tn5');

  return (
    <div className="animate-fade-in space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-white">Infraestructura de Drenaje Urbano</h2>
          <p className="mt-1 text-sm text-gray-400">
            Inventario, diagnóstico y estado de la red de macrodrenaje.
            Fuente: Informe Ing. Claudio Bravo + Plan de Emergencia Hídrica MSMTuc.
          </p>
        </div>
        <UncertaintyBadge level="dato_confirmado" size="md" />
      </div>

      {/* Metric cards */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="card-glow p-4">
          <div className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-cyan/10">
              <Droplets size={18} className="text-brand-cyan" />
            </div>
            <span className="text-xs font-medium uppercase tracking-wider text-gray-400">Total elementos</span>
          </div>
          <p className="mt-3 text-2xl font-bold text-white">{total}</p>
          <p className="mt-1 text-xs text-gray-500">infraestructuras registradas</p>
        </div>

        <div className="card-glow p-4">
          <div className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-red-500/10">
              <XCircle size={18} className="text-red-400" />
            </div>
            <span className="text-xs font-medium uppercase tracking-wider text-gray-400">Colapsados</span>
          </div>
          <p className="mt-3 text-2xl font-bold text-red-400">{byStatus['colapsado'] || 0}</p>
          <p className="mt-1 text-xs text-gray-500">fuera de servicio</p>
        </div>

        <div className="card-glow p-4">
          <div className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-yellow-500/10">
              <AlertTriangle size={18} className="text-yellow-400" />
            </div>
            <span className="text-xs font-medium uppercase tracking-wider text-gray-400">Problemas</span>
          </div>
          <p className="mt-3 text-2xl font-bold text-yellow-400">{totalProblems}</p>
          <p className="mt-1 text-xs text-gray-500">deficiencias identificadas</p>
        </div>

        <div className="card-glow p-4">
          <div className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-500/10">
              <Construction size={18} className="text-blue-400" />
            </div>
            <span className="text-xs font-medium uppercase tracking-wider text-gray-400">Propuestos</span>
          </div>
          <p className="mt-3 text-2xl font-bold text-blue-400">{(byStatus['propuesto'] || 0) + (byStatus['no_construido'] || 0)}</p>
          <p className="mt-1 text-xs text-gray-500">pendientes de ejecución</p>
        </div>
      </div>

      {/* Charts row */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        {/* Status distribution */}
        <div className="card-glow p-5">
          <h3 className="mb-4 text-sm font-semibold text-white">Distribución por Estado</h3>
          <div className="flex items-center gap-6">
            <ResponsiveContainer width="50%" height={200}>
              <PieChart>
                <Pie
                  data={pieData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={45}
                  outerRadius={75}
                  strokeWidth={0}
                >
                  {pieData.map((entry, i) => (
                    <Cell key={i} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#151d30',
                    border: '1px solid rgba(46,177,255,0.3)',
                    borderRadius: 8,
                    fontSize: 12,
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
            <div className="space-y-2">
              {pieData.map((entry) => (
                <div key={entry.name} className="flex items-center gap-2 text-xs">
                  <span className="h-3 w-3 rounded-full" style={{ backgroundColor: entry.color }} />
                  <span className="text-gray-300">{entry.name}</span>
                  <span className="ml-auto font-mono text-gray-400">{entry.value}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Capacity comparison */}
        <div className="card-glow p-5">
          <h3 className="mb-4 text-sm font-semibold text-white">Capacidad por Colector (m³/s)</h3>
          {capacityData.length > 0 ? (
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={capacityData} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                <XAxis type="number" tick={{ fontSize: 10 }} />
                <YAxis type="category" dataKey="nombre" tick={{ fontSize: 9 }} width={140} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#151d30',
                    border: '1px solid rgba(46,177,255,0.3)',
                    borderRadius: 8,
                    fontSize: 12,
                  }}
                />
                <Bar dataKey="capacidad" name="Capacidad (m³/s)" radius={[0, 4, 4, 0]}>
                  {capacityData.map((entry, i) => (
                    <Cell key={i} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <p className="text-xs text-gray-500">Sin datos de capacidad registrados.</p>
          )}
        </div>
      </div>

      {/* Bravo diagnosis banner */}
      {bravoNote && (
        <div className="rounded-xl border border-brand-yellow/20 bg-brand-yellow/5 p-5">
          <div className="flex items-start gap-3">
            <FileWarning size={20} className="mt-0.5 flex-shrink-0 text-brand-yellow" />
            <div>
              <p className="text-sm font-semibold text-brand-yellow">
                Diagnóstico Ing. Claudio Bravo — 19/11/2025
              </p>
              <p className="mt-2 text-xs leading-relaxed text-gray-300">
                {bravoNote.contenido}
              </p>
              <div className="mt-3 flex items-center gap-3">
                <UncertaintyBadge level={bravoNote.certainty} size="sm" />
                <button
                  onClick={openFullReport}
                  className="flex items-center gap-1.5 rounded-lg border border-brand-yellow/30 bg-brand-yellow/10 px-3 py-1.5 text-[11px] font-semibold text-brand-yellow transition-all hover:bg-brand-yellow/20"
                >
                  <FileWarning size={12} />
                  Ver informe completo (10 páginas)
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Filter bar */}
      <div className="flex items-center gap-2">
        <span className="text-xs font-medium text-gray-500">Filtrar:</span>
        <button
          onClick={() => setFilterStatus(null)}
          className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
            !filterStatus ? 'bg-brand-blue/20 text-brand-cyan' : 'text-gray-500 hover:text-gray-300'
          }`}
        >
          Todos
        </button>
        {Object.entries(STATUS_CONFIG).map(([key, cfg]) => (
          <button
            key={key}
            onClick={() => setFilterStatus(filterStatus === key ? null : key)}
            className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
              filterStatus === key ? 'text-white' : 'text-gray-500 hover:text-gray-300'
            }`}
            style={filterStatus === key ? { backgroundColor: `${cfg.color}25`, color: cfg.color } : {}}
          >
            {cfg.label}
          </button>
        ))}
      </div>

      {/* Infrastructure inventory */}
      <div className="space-y-3">
        {filtered.map((item) => {
          const cfg = STATUS_CONFIG[item.estado];
          const StatusIcon = cfg?.icon || CircleDashed;
          const isExpanded = expandedItem === item.id;

          return (
            <div
              key={item.id}
              className="card-glow overflow-hidden transition-all duration-200"
            >
              <button
                onClick={() => setExpandedItem(isExpanded ? null : item.id)}
                className="flex w-full items-start gap-4 p-4 text-left hover:bg-white/[0.02]"
              >
                <div
                  className="mt-0.5 flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-lg"
                  style={{ backgroundColor: cfg?.bg }}
                >
                  <StatusIcon size={18} style={{ color: cfg?.color }} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-white truncate">{item.nombre}</p>
                      <div className="mt-1 flex flex-wrap items-center gap-2">
                        <span
                          className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-medium"
                          style={{
                            backgroundColor: `${cfg?.color}15`,
                            color: cfg?.color,
                            border: `1px solid ${cfg?.color}40`,
                          }}
                        >
                          {cfg?.label}
                        </span>
                        <span className="text-[10px] text-gray-500">
                          {TIPO_LABELS[item.tipo] || item.tipo}
                        </span>
                        {item.cuenca && (
                          <span className="text-[10px] text-gray-600">
                            Cuenca: {item.cuenca}
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center gap-2 flex-shrink-0">
                      <UncertaintyBadge level={item.certainty} size="sm" showTooltip={false} />
                      {isExpanded ? (
                        <ChevronUp size={14} className="text-gray-500" />
                      ) : (
                        <ChevronDown size={14} className="text-gray-500" />
                      )}
                    </div>
                  </div>
                  <p className="mt-1 text-xs text-gray-400 line-clamp-2">{item.descripcion}</p>
                </div>
              </button>

              {isExpanded && (
                <div className="border-t border-white/5 bg-surface-600/30 px-4 py-4 space-y-4">
                  {/* Properties grid */}
                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                    {item.capacidad_m3s != null && (
                      <div>
                        <p className="text-[10px] font-medium uppercase tracking-wider text-gray-500">Capacidad</p>
                        <p className="mt-0.5 font-mono text-sm text-brand-cyan">{item.capacidad_m3s} m³/s</p>
                      </div>
                    )}
                    {item.seccion && (
                      <div>
                        <p className="text-[10px] font-medium uppercase tracking-wider text-gray-500">Sección</p>
                        <p className="mt-0.5 text-sm text-gray-300">{item.seccion}</p>
                      </div>
                    )}
                    {item.longitud_m && (
                      <div>
                        <p className="text-[10px] font-medium uppercase tracking-wider text-gray-500">Longitud</p>
                        <p className="mt-0.5 font-mono text-sm text-gray-300">{item.longitud_m} m</p>
                      </div>
                    )}
                    {item.anio_construccion && (
                      <div>
                        <p className="text-[10px] font-medium uppercase tracking-wider text-gray-500">Año</p>
                        <p className="mt-0.5 text-sm text-gray-300">{item.anio_construccion}</p>
                      </div>
                    )}
                    {item.proyecto_origen && (
                      <div>
                        <p className="text-[10px] font-medium uppercase tracking-wider text-gray-500">Proyecto</p>
                        <p className="mt-0.5 text-sm text-gray-300">{item.proyecto_origen}</p>
                      </div>
                    )}
                  </div>

                  {/* Location */}
                  <div className="flex items-center gap-2 text-xs text-gray-400">
                    <MapPin size={12} />
                    <span className="font-mono">{item.lat.toFixed(4)}, {item.lon.toFixed(4)}</span>
                    {item.lat_fin && item.lon_fin && (
                      <>
                        <ArrowRight size={10} />
                        <span className="font-mono">{item.lat_fin.toFixed(4)}, {item.lon_fin.toFixed(4)}</span>
                      </>
                    )}
                  </div>

                  {/* Problems */}
                  {item.problemas && item.problemas.length > 0 && (
                    <div>
                      <p className="mb-2 flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider text-red-400">
                        <AlertTriangle size={11} />
                        Problemas identificados
                      </p>
                      <ul className="space-y-1.5">
                        {item.problemas.map((p, i) => (
                          <li key={i} className="flex gap-2 text-xs text-gray-300">
                            <span className="mt-1 h-1.5 w-1.5 flex-shrink-0 rounded-full bg-red-400" />
                            {p}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {/* View photos button */}
                  {getImagesByTag(item.id).length > 0 && (
                    <button
                      onClick={() => openViewerForItem(item.id)}
                      className="flex items-center gap-2 rounded-lg border border-brand-cyan/30 bg-brand-cyan/10 px-4 py-2.5 text-xs font-semibold text-brand-cyan transition-all hover:bg-brand-cyan/20 hover:shadow-glow"
                    >
                      <MapPin size={14} />
                      Ver fotos del relevamiento
                    </button>
                  )}

                  {/* Observations */}
                  {item.observaciones && (
                    <p className="rounded-lg border border-white/5 bg-surface-700/50 p-3 text-[11px] italic text-gray-500">
                      {item.observaciones}
                    </p>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Image Viewer Modal */}
      <ImageViewer
        images={viewerImages}
        initialIndex={viewerIndex}
        isOpen={viewerOpen}
        onClose={() => setViewerOpen(false)}
      />

      {/* Methodology note */}
      <div className="rounded-xl border border-brand-cyan/20 bg-brand-cyan/5 p-4">
        <p className="flex items-center gap-2 text-sm font-medium text-brand-cyan">
          <Wrench size={16} />
          Nota sobre la red de drenaje
        </p>
        <p className="mt-2 text-xs text-gray-400">
          El inventario incluye infraestructura existente (relevada en campo por Ing. Bravo, 13/11/2025)
          y proyectos propuestos del Plan de Emergencia Hídrica MSMTuc 2025. Los colectores propuestos
          cuentan con modelación HEC-RAS sobre LiDAR 2025. Los espacios de laminación del PROMEBA 2004
          que nunca se construyeron son una brecha crítica en el sistema de drenaje de Alberdi Norte.
        </p>
      </div>
    </div>
  );
}
