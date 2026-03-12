import { useState } from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts';
import {
  Cpu,
  Layers,
  AlertTriangle,
  Ruler,
  Waves,
  Mountain,
  TriangleAlert,
  PersonStanding,
  Car,
  Info,
  ChevronDown,
  ChevronUp,
  MapPin,
  Zap,
  Image as ImageIcon,
} from 'lucide-react';
import UncertaintyBadge from '../common/UncertaintyBadge';
import ImageViewer from '../common/ImageViewer';
import { hydraulicModels, technicalNotes } from '../../data/mockData';
import { hecHmsImages, hecRasTiranteImages, hecRasDxvImages, getImagesByTag } from '../../data/imageRegistry';
import type { HydraulicModelOutput } from '../../types';

// DxV danger thresholds
const DXV_THRESHOLDS = [
  { min: 0, max: 0.25, label: 'Caminar con dificultad', color: '#22c55e', bgColor: 'rgba(34,197,94,0.12)', icon: PersonStanding },
  { min: 0.25, max: 0.50, label: 'Difícil mantenerse de pie', color: '#f59e0b', bgColor: 'rgba(245,158,11,0.12)', icon: PersonStanding },
  { min: 0.50, max: 1.0, label: 'Peligroso para personas', color: '#ef4444', bgColor: 'rgba(239,68,68,0.12)', icon: TriangleAlert },
  { min: 1.0, max: Infinity, label: 'Arrastra vehículos', color: '#dc2626', bgColor: 'rgba(220,38,38,0.15)', icon: Car },
];

const MODEL_ICONS: Record<string, string> = {
  'HEC-RAS': '#0066FF',
  'HEC-HMS': '#22c55e',
  'IBER': '#a855f7',
  'otro': '#6b7280',
};

const TIPO_LABELS: Record<string, { label: string; unit: string; color: string }> = {
  tirante: { label: 'Tirante de agua', unit: 'm', color: '#2EB1FF' },
  velocidad: { label: 'Velocidad', unit: 'm/s', color: '#22c55e' },
  dxv: { label: 'Índice de Sumergencia (D×V)', unit: 'm²/s', color: '#ef4444' },
  caudal: { label: 'Caudal', unit: 'm³/s', color: '#f59e0b' },
  area_inundacion: { label: 'Área de inundación', unit: 'ha', color: '#a855f7' },
};

// Map model IDs to their image groups
const MODEL_IMAGE_GROUPS: Record<string, typeof hecHmsImages> = {
  hm1: hecHmsImages,
  hm2: hecRasTiranteImages,
  hm3: hecRasDxvImages,
};

export default function HydraulicModelPanel() {
  const [expandedModel, setExpandedModel] = useState<string | null>(null);
  const [viewerOpen, setViewerOpen] = useState(false);
  const [viewerImages, setViewerImages] = useState<{ src: string; title: string; description?: string }[]>([]);
  const [viewerIndex, setViewerIndex] = useState(0);

  function openViewer(modelId: string) {
    const group = MODEL_IMAGE_GROUPS[modelId];
    if (group) {
      setViewerImages(group.images.map((img) => ({ src: img.src, title: img.title, description: img.description })));
      setViewerIndex(0);
      setViewerOpen(true);
    }
  }

  // Chart: comparison of model ranges
  const rangeData = hydraulicModels.map((m) => ({
    nombre: m.nombre.length > 30 ? m.nombre.slice(0, 27) + '...' : m.nombre,
    min: m.rango_valores.min,
    max: m.rango_valores.max,
    unidad: m.rango_valores.unidad,
    tipo: m.tipo_resultado,
  }));

  // DxV model
  const dxvModel = hydraulicModels.find((m) => m.tipo_resultado === 'dxv');

  // DxV note
  const dxvNote = technicalNotes.find((n) => n.id === 'tn7');
  const hecNote = technicalNotes.find((n) => n.id === 'tn4');

  return (
    <div className="animate-fade-in space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-white">Modelos Hidráulicos</h2>
          <p className="mt-1 text-sm text-gray-400">
            Resultados HEC-RAS / HEC-HMS sobre relevamiento LiDAR 2025.
            Evento de diseño: recurrencia 25 años (177.6 mm/h — Yerba Buena 12/02/2021).
          </p>
        </div>
        <UncertaintyBadge level="dato_confirmado" size="md" />
      </div>

      {/* Quick stats */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="card-glow p-4">
          <div className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-blue/10">
              <Cpu size={18} className="text-brand-blue" />
            </div>
            <span className="text-xs font-medium uppercase tracking-wider text-gray-400">Modelos</span>
          </div>
          <p className="mt-3 text-2xl font-bold text-white">{hydraulicModels.length}</p>
          <p className="mt-1 text-xs text-gray-500">outputs disponibles</p>
        </div>

        <div className="card-glow p-4">
          <div className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-cyan/10">
              <Mountain size={18} className="text-brand-cyan" />
            </div>
            <span className="text-xs font-medium uppercase tracking-wider text-gray-400">DEM</span>
          </div>
          <p className="mt-3 text-lg font-bold text-white">LiDAR 2025</p>
          <p className="mt-1 text-xs text-gray-500">alta resolución</p>
        </div>

        <div className="card-glow p-4">
          <div className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-yellow-500/10">
              <Zap size={18} className="text-yellow-400" />
            </div>
            <span className="text-xs font-medium uppercase tracking-wider text-gray-400">Evento diseño</span>
          </div>
          <p className="mt-3 text-2xl font-bold text-yellow-400">177.6</p>
          <p className="mt-1 text-xs text-gray-500">mm/h pico (T=25a)</p>
        </div>

        <div className="card-glow p-4">
          <div className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-red-500/10">
              <Waves size={18} className="text-red-400" />
            </div>
            <span className="text-xs font-medium uppercase tracking-wider text-gray-400">D×V máx</span>
          </div>
          <p className="mt-3 text-2xl font-bold text-red-400">{dxvModel?.rango_valores.max || '–'}</p>
          <p className="mt-1 text-xs text-gray-500">m²/s (peligroso)</p>
        </div>
      </div>

      {/* DxV danger scale */}
      <div className="card-glow p-5">
        <h3 className="mb-4 flex items-center gap-2 text-sm font-semibold text-white">
          <TriangleAlert size={16} className="text-red-400" />
          Escala de Peligrosidad — Índice de Sumergencia (D×V)
        </h3>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {DXV_THRESHOLDS.map((t, i) => {
            const ThresholdIcon = t.icon;
            return (
              <div
                key={i}
                className="flex items-center gap-3 rounded-lg p-3"
                style={{ backgroundColor: t.bgColor, border: `1px solid ${t.color}30` }}
              >
                <ThresholdIcon size={20} style={{ color: t.color }} />
                <div>
                  <p className="text-xs font-semibold" style={{ color: t.color }}>
                    {t.max === Infinity
                      ? `> ${t.min} m²/s`
                      : `${t.min} – ${t.max} m²/s`}
                  </p>
                  <p className="mt-0.5 text-[10px] text-gray-400">{t.label}</p>
                </div>
              </div>
            );
          })}
        </div>
        {dxvModel && (
          <div className="mt-4 flex items-center gap-2 rounded-lg border border-red-500/20 bg-red-500/5 p-3">
            <AlertTriangle size={14} className="flex-shrink-0 text-red-400" />
            <p className="text-xs text-gray-300">
              El modelo HEC-RAS Zona 1 muestra valores de D×V hasta <span className="font-mono font-semibold text-red-400">{dxvModel.rango_valores.max} m²/s</span> en
              condiciones actuales (sin Colector Norte Panamá). Esto significa <span className="font-semibold text-red-400">peligro para personas de pie</span> en
              sectores de Alberdi Norte y Campo Norte.
            </p>
          </div>
        )}
      </div>

      {/* Range comparison chart */}
      <div className="card-glow p-5">
        <h3 className="mb-4 text-sm font-semibold text-white">Rango de Valores por Modelo</h3>
        <ResponsiveContainer width="100%" height={200}>
          <BarChart data={rangeData} layout="vertical">
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
            <XAxis type="number" tick={{ fontSize: 10 }} />
            <YAxis type="category" dataKey="nombre" tick={{ fontSize: 9 }} width={180} />
            <Tooltip
              contentStyle={{
                backgroundColor: '#151d30',
                border: '1px solid rgba(46,177,255,0.3)',
                borderRadius: 8,
                fontSize: 12,
              }}
              formatter={(value: any, name: string) => {
                const item = rangeData.find((d) =>
                  name === 'min' ? d.min === value : d.max === value
                );
                return [`${value} ${item?.unidad || ''}`, name === 'min' ? 'Mínimo' : 'Máximo'];
              }}
            />
            <Legend />
            <Bar dataKey="min" name="Mínimo" fill="#2EB1FF" opacity={0.5} radius={[0, 2, 2, 0]} />
            <Bar dataKey="max" name="Máximo" fill="#ef4444" radius={[0, 4, 4, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Model cards */}
      <div className="space-y-3">
        {hydraulicModels.map((model) => {
          const isExpanded = expandedModel === model.id;
          const tipoConfig = TIPO_LABELS[model.tipo_resultado];
          const modelColor = MODEL_ICONS[model.modelo] || '#6b7280';

          return (
            <div key={model.id} className="card-glow overflow-hidden">
              <button
                onClick={() => setExpandedModel(isExpanded ? null : model.id)}
                className="flex w-full items-start gap-4 p-4 text-left hover:bg-white/[0.02]"
              >
                <div
                  className="mt-0.5 flex h-12 w-12 flex-shrink-0 flex-col items-center justify-center rounded-lg"
                  style={{ backgroundColor: `${modelColor}15`, border: `1px solid ${modelColor}30` }}
                >
                  <Cpu size={16} style={{ color: modelColor }} />
                  <span className="mt-0.5 text-[8px] font-bold" style={{ color: modelColor }}>
                    {model.modelo}
                  </span>
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-white">{model.nombre}</p>
                      <div className="mt-1 flex flex-wrap items-center gap-2">
                        <span
                          className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-medium"
                          style={{
                            backgroundColor: `${tipoConfig?.color}15`,
                            color: tipoConfig?.color,
                            border: `1px solid ${tipoConfig?.color}40`,
                          }}
                        >
                          {tipoConfig?.label}
                        </span>
                        <span className="text-[10px] text-gray-500">{model.zona}</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 flex-shrink-0">
                      <UncertaintyBadge level={model.certainty} size="sm" showTooltip={false} />
                      {isExpanded ? <ChevronUp size={14} className="text-gray-500" /> : <ChevronDown size={14} className="text-gray-500" />}
                    </div>
                  </div>

                  {/* Quick range display */}
                  <div className="mt-2 flex items-center gap-3">
                    <div className="flex items-center gap-1.5">
                      <Ruler size={12} className="text-gray-500" />
                      <span className="text-xs text-gray-400">
                        Rango: <span className="font-mono text-brand-cyan">{model.rango_valores.min}</span>
                        {' – '}
                        <span className="font-mono text-red-400">{model.rango_valores.max}</span>
                        {' '}
                        <span className="text-gray-500">{model.rango_valores.unidad}</span>
                      </span>
                    </div>
                  </div>
                </div>
              </button>

              {isExpanded && (
                <div className="border-t border-white/5 bg-surface-600/30 px-4 py-4 space-y-4">
                  {/* Parameters */}
                  <div>
                    <p className="mb-2 text-[10px] font-semibold uppercase tracking-wider text-gray-500">
                      Parámetros del modelo
                    </p>
                    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                      {model.parametros.lluvia_mm != null && (
                        <div>
                          <p className="text-[10px] text-gray-500">Lluvia</p>
                          <p className="font-mono text-sm text-gray-300">{model.parametros.lluvia_mm} mm</p>
                        </div>
                      )}
                      {model.parametros.intensidad_pico_mm_h != null && (
                        <div>
                          <p className="text-[10px] text-gray-500">Intensidad pico</p>
                          <p className="font-mono text-sm text-gray-300">{model.parametros.intensidad_pico_mm_h} mm/h</p>
                        </div>
                      )}
                      {model.parametros.recurrencia_anos != null && (
                        <div>
                          <p className="text-[10px] text-gray-500">Recurrencia</p>
                          <p className="font-mono text-sm text-gray-300">{model.parametros.recurrencia_anos} años</p>
                        </div>
                      )}
                      {model.parametros.duracion_h != null && (
                        <div>
                          <p className="text-[10px] text-gray-500">Duración</p>
                          <p className="font-mono text-sm text-gray-300">{model.parametros.duracion_h} h</p>
                        </div>
                      )}
                      {model.parametros.dem_fuente && (
                        <div>
                          <p className="text-[10px] text-gray-500">DEM</p>
                          <p className="text-sm text-gray-300">{model.parametros.dem_fuente}</p>
                        </div>
                      )}
                      {model.parametros.estacion_referencia && (
                        <div>
                          <p className="text-[10px] text-gray-500">Estación referencia</p>
                          <p className="text-sm text-gray-300">{model.parametros.estacion_referencia}</p>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Value range visual */}
                  <div>
                    <p className="mb-2 text-[10px] font-semibold uppercase tracking-wider text-gray-500">
                      Rango de valores
                    </p>
                    <div className="relative h-8 rounded-lg bg-surface-500 overflow-hidden">
                      <div
                        className="absolute inset-y-0 left-0 rounded-lg"
                        style={{
                          width: '100%',
                          background: model.tipo_resultado === 'dxv'
                            ? 'linear-gradient(90deg, #22c55e, #f59e0b, #ef4444, #dc2626)'
                            : 'linear-gradient(90deg, #0066FF30, #2EB1FF, #ef4444)',
                        }}
                      />
                      <div className="absolute inset-0 flex items-center justify-between px-3">
                        <span className="text-xs font-mono font-semibold text-white drop-shadow-lg">
                          {model.rango_valores.min} {model.rango_valores.unidad}
                        </span>
                        <span className="text-xs font-mono font-semibold text-white drop-shadow-lg">
                          {model.rango_valores.max} {model.rango_valores.unidad}
                        </span>
                      </div>
                    </div>
                    {model.tipo_resultado === 'dxv' && (
                      <div className="mt-2 flex justify-between text-[9px] text-gray-500">
                        <span>Seguro</span>
                        <span>Dif. caminar</span>
                        <span>Peligroso</span>
                        <span>Arrastra vehículos</span>
                      </div>
                    )}
                  </div>

                  {/* Spatial coverage */}
                  {model.cobertura_espacial && (
                    <div>
                      <p className="mb-2 text-[10px] font-semibold uppercase tracking-wider text-gray-500">
                        Cobertura espacial
                      </p>
                      {model.cobertura_espacial.bbox && (
                        <div className="flex items-center gap-2 text-xs text-gray-400">
                          <MapPin size={12} />
                          <span className="font-mono">
                            [{model.cobertura_espacial.bbox.map((v) => v.toFixed(3)).join(', ')}]
                          </span>
                        </div>
                      )}
                      {model.cobertura_espacial.zonas_afectadas && (
                        <div className="mt-2 flex flex-wrap gap-1.5">
                          {model.cobertura_espacial.zonas_afectadas.map((z, i) => (
                            <span
                              key={i}
                              className="rounded-full border border-white/10 bg-surface-600 px-2 py-0.5 text-[10px] text-gray-400"
                            >
                              {z}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  )}

                  {/* Source */}
                  <div className="flex items-center gap-2 text-xs text-gray-500">
                    <Info size={12} />
                    <span>{model.fuente_datos} — {model.fecha_modelo}</span>
                  </div>

                  {/* View map button */}
                  {MODEL_IMAGE_GROUPS[model.id] && (
                    <button
                      onClick={() => openViewer(model.id)}
                      className="flex items-center gap-2 rounded-lg border border-brand-cyan/30 bg-brand-cyan/10 px-4 py-2.5 text-xs font-semibold text-brand-cyan transition-all hover:bg-brand-cyan/20 hover:shadow-glow"
                    >
                      <ImageIcon size={14} />
                      Ver mapa del modelo
                    </button>
                  )}

                  {/* Observations */}
                  {model.observaciones && (
                    <p className="rounded-lg border border-white/5 bg-surface-700/50 p-3 text-[11px] italic text-gray-500">
                      {model.observaciones}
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

      {/* HEC note */}
      {hecNote && (
        <div className="rounded-xl border border-brand-cyan/20 bg-brand-cyan/5 p-4">
          <p className="flex items-center gap-2 text-sm font-medium text-brand-cyan">
            <Info size={16} />
            Disponibilidad de modelos
          </p>
          <p className="mt-2 text-xs text-gray-400">
            {hecNote.contenido}
          </p>
        </div>
      )}

      {/* Methodology note */}
      <div className="rounded-xl border border-brand-yellow/20 bg-brand-yellow/5 p-4">
        <p className="flex items-center gap-2 text-sm font-medium text-brand-yellow">
          <AlertTriangle size={16} />
          Nota metodológica
        </p>
        <p className="mt-2 text-xs text-gray-400">
          Los resultados corresponden a modelación sobre DEM LiDAR 2025 con evento de diseño de recurrencia 25 años
          (intensidad pico 177.6 mm/h, estación Yerba Buena). Los rasters de tirante y D×V representan la
          condición actual sin las obras del Colector Norte Panamá. La comparación pre/post obra requiere acceso
          a los archivos .g01 y .p01 del proyecto HEC-RAS. Las coberturas espaciales son aproximadas y
          deben validarse con los rasters georreferenciados originales.
        </p>
      </div>
    </div>
  );
}
