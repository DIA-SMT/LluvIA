import { useState } from 'react';
import {
  FlaskConical,
  Sliders,
  AlertTriangle,
  Shield,
  Target,
  BarChart3,
  ChevronDown,
  ChevronUp,
  Plus,
  Eye,
} from 'lucide-react';
import {
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  ResponsiveContainer,
} from 'recharts';
import UncertaintyBadge from '../common/UncertaintyBadge';
import RiskSemaphore from '../common/RiskSemaphore';
import { defaultScenarios, SYSTEM_CONSTANTS } from '../../data/mockData';
import type { ScenarioConfig, ScenarioType, ScenarioWeights } from '../../types';

const DEFAULT_WEIGHTS: ScenarioWeights = {
  lluvia: 0.2,
  hidrologico: 0.3,
  territorial: 0.2,
  historico: 0.15,
  vulnerabilidad: 0.15,
};

function calculateQuickScore(config: {
  lluvia_mm: number;
  caudal_egreso: number;
  aporte_cuencas_intermedias: number;
  saturacion_terreno: number;
  pesos: ScenarioWeights;
}) {
  const { lluvia_mm, caudal_egreso, aporte_cuencas_intermedias, saturacion_terreno, pesos } = config;
  const caudal_total = caudal_egreso + aporte_cuencas_intermedias;

  const s_lluvia = Math.min((lluvia_mm / 150) * 100, 100);
  const s_hidro = Math.min((caudal_total / SYSTEM_CONSTANTS.rio_sali.umbral_desborde_m3s) * 100, 100);
  const s_terr = saturacion_terreno;
  const s_hist = Math.min(((lluvia_mm / 100) * (caudal_total / 250)) * 50, 100);
  const s_vuln = caudal_total > 315 ? 90 : caudal_total > 250 ? 70 : caudal_total > 180 ? 50 : 30;

  const total = s_lluvia * pesos.lluvia + s_hidro * pesos.hidrologico + s_terr * pesos.territorial + s_hist * pesos.historico + s_vuln * pesos.vulnerabilidad;

  const nivel = total >= 90 ? 'critico' : total >= 75 ? 'muy_alto' : total >= 50 ? 'alto' : total >= 25 ? 'moderado' : 'bajo';

  return {
    score_total: Math.round(total),
    score_lluvia: Math.round(s_lluvia),
    score_hidrologico: Math.round(s_hidro),
    score_territorial: Math.round(s_terr),
    score_historico: Math.round(s_hist),
    score_vulnerabilidad: Math.round(s_vuln),
    nivel_riesgo: nivel as any,
    caudal_total,
    supera_cauce: caudal_total > SYSTEM_CONSTANTS.rio_sali.capacidad_cauce_m3s,
    supera_desborde: caudal_total > SYSTEM_CONSTANTS.rio_sali.umbral_desborde_m3s,
  };
}

export default function ScenarioBuilder() {
  const [activeTab, setActiveTab] = useState<'presets' | 'custom'>('presets');
  const [selectedScenario, setSelectedScenario] = useState<ScenarioConfig | null>(defaultScenarios[0]);
  const [expandedScenario, setExpandedScenario] = useState<string | null>(defaultScenarios[0].id);

  // Custom scenario state
  const [custom, setCustom] = useState({
    lluvia_mm: 80,
    duracion_h: 8,
    caudal_ingreso: 200,
    caudal_egreso: 200,
    aporte_intermedias: 80,
    saturacion: 70,
    nivel_embalse: 605.5,
  });
  const [weights, setWeights] = useState<ScenarioWeights>(DEFAULT_WEIGHTS);

  const customScore = calculateQuickScore({
    lluvia_mm: custom.lluvia_mm,
    caudal_egreso: custom.caudal_egreso,
    aporte_cuencas_intermedias: custom.aporte_intermedias,
    saturacion_terreno: custom.saturacion,
    pesos: weights,
  });

  const radarData = [
    { subject: 'Lluvia', value: customScore.score_lluvia, fullMark: 100 },
    { subject: 'Hidrológico', value: customScore.score_hidrologico, fullMark: 100 },
    { subject: 'Territorial', value: customScore.score_territorial, fullMark: 100 },
    { subject: 'Histórico', value: customScore.score_historico, fullMark: 100 },
    { subject: 'Vulnerabilidad', value: customScore.score_vulnerabilidad, fullMark: 100 },
  ];

  return (
    <div className="animate-fade-in space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-white">Constructor de Escenarios</h2>
          <p className="mt-1 text-sm text-gray-400">
            Construcción de escenarios hipotéticos y exploratorios de riesgo hídrico.
          </p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => setActiveTab('presets')}
            className={`rounded-lg px-4 py-2 text-xs font-medium transition-colors ${
              activeTab === 'presets' ? 'bg-brand-blue/20 text-brand-cyan' : 'text-gray-500 hover:text-gray-300'
            }`}
          >
            <Shield size={14} className="mr-1 inline" />
            Preconfigurados
          </button>
          <button
            onClick={() => setActiveTab('custom')}
            className={`rounded-lg px-4 py-2 text-xs font-medium transition-colors ${
              activeTab === 'custom' ? 'bg-brand-blue/20 text-brand-cyan' : 'text-gray-500 hover:text-gray-300'
            }`}
          >
            <Sliders size={14} className="mr-1 inline" />
            Personalizado
          </button>
        </div>
      </div>

      {/* Methodology warning */}
      <div className="rounded-xl border border-brand-yellow/20 bg-brand-yellow/5 p-4">
        <p className="flex items-center gap-2 text-xs font-medium text-brand-yellow">
          <AlertTriangle size={14} />
          Advertencia metodológica fundamental
        </p>
        <p className="mt-1 text-[11px] text-gray-400">
          Los escenarios son exploratorios y heurísticos. No constituyen resultados de simulación hidrodinámica calibrada.
          Para certificar cotas de inundación se requiere validación con ecuaciones 2D de Saint-Venant acopladas a MDT LiDAR.
          Un incremento de caudal no genera una subida lineal del nivel hidrométrico.
        </p>
      </div>

      {activeTab === 'presets' && (
        <div className="space-y-4">
          {defaultScenarios.map((esc) => (
            <div key={esc.id} className="card-glow overflow-hidden">
              <button
                onClick={() => {
                  setExpandedScenario(expandedScenario === esc.id ? null : esc.id);
                  setSelectedScenario(esc);
                }}
                className="flex w-full items-center justify-between p-5 text-left"
              >
                <div className="flex items-center gap-4">
                  <FlaskConical
                    size={20}
                    className={
                      esc.tipo === 'conservador'
                        ? 'text-green-400'
                        : esc.tipo === 'intermedio'
                        ? 'text-orange-400'
                        : 'text-red-400'
                    }
                  />
                  <div>
                    <p className="text-sm font-semibold text-white">{esc.nombre}</p>
                    <p className="mt-0.5 text-xs text-gray-500">{esc.descripcion.slice(0, 100)}...</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  {esc.resultado && (
                    <RiskSemaphore level={esc.resultado.nivel_riesgo} size="sm" />
                  )}
                  <UncertaintyBadge level={esc.certainty} size="sm" showTooltip={false} />
                  {expandedScenario === esc.id ? <ChevronUp size={16} className="text-gray-400" /> : <ChevronDown size={16} className="text-gray-400" />}
                </div>
              </button>

              {expandedScenario === esc.id && esc.resultado && (
                <div className="border-t border-white/5 p-5 animate-slide-up">
                  <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
                    {/* Variables */}
                    <div>
                      <h4 className="mb-3 text-xs font-semibold uppercase tracking-wider text-gray-500">Variables de entrada</h4>
                      <div className="space-y-2 text-xs">
                        <div className="flex justify-between"><span className="text-gray-400">Lluvia</span><span className="font-mono text-white">{esc.lluvia_mm} mm / {esc.duracion_lluvia_h}h</span></div>
                        <div className="flex justify-between"><span className="text-gray-400">Caudal ingreso</span><span className="font-mono text-white">{esc.caudal_ingreso} m³/s</span></div>
                        <div className="flex justify-between"><span className="text-gray-400">Caudal erogación</span><span className="font-mono text-white">{esc.caudal_egreso} m³/s</span></div>
                        <div className="flex justify-between"><span className="text-gray-400">Aportes intermedios</span><span className="font-mono text-white">{esc.aporte_cuencas_intermedias} m³/s</span></div>
                        <div className="flex justify-between"><span className="text-gray-400">Caudal total estimado</span><span className="font-mono text-brand-cyan">{esc.resultado.caudal_total_estimado} m³/s</span></div>
                        <div className="flex justify-between"><span className="text-gray-400">Saturación terreno</span><span className="font-mono text-white">{esc.saturacion_terreno}%</span></div>
                      </div>

                      <div className="mt-4 space-y-2">
                        <div className={`rounded-lg p-2 text-xs ${esc.resultado.supera_capacidad_cauce ? 'bg-yellow-500/10 text-yellow-400' : 'bg-green-500/10 text-green-400'}`}>
                          {esc.resultado.supera_capacidad_cauce ? '⚠ Supera capacidad de cauce (250 m³/s)' : '✓ Dentro de capacidad de cauce'}
                        </div>
                        <div className={`rounded-lg p-2 text-xs ${esc.resultado.supera_umbral_desborde ? 'bg-red-500/10 text-red-400' : 'bg-green-500/10 text-green-400'}`}>
                          {esc.resultado.supera_umbral_desborde ? '🔴 SUPERA UMBRAL DE DESBORDE (315 m³/s)' : '✓ Bajo umbral de desborde'}
                        </div>
                      </div>
                    </div>

                    {/* Score + Risk */}
                    <div>
                      <h4 className="mb-3 text-xs font-semibold uppercase tracking-wider text-gray-500">Score de riesgo</h4>
                      <div className="flex items-center gap-3 mb-4">
                        <span className="text-4xl font-bold text-white">{esc.resultado.score_total}</span>
                        <span className="text-sm text-gray-500">/100</span>
                        <RiskSemaphore level={esc.resultado.nivel_riesgo} size="md" />
                      </div>
                      <div className="space-y-2">
                        {[
                          { label: 'Lluvia', score: esc.resultado.score_lluvia, color: '#2EB1FF' },
                          { label: 'Hidrológico', score: esc.resultado.score_hidrologico, color: '#0066FF' },
                          { label: 'Territorial', score: esc.resultado.score_territorial, color: '#a855f7' },
                          { label: 'Histórico', score: esc.resultado.score_historico, color: '#f59e0b' },
                          { label: 'Vulnerabilidad', score: esc.resultado.score_vulnerabilidad, color: '#ef4444' },
                        ].map((comp) => (
                          <div key={comp.label} className="flex items-center gap-3">
                            <span className="w-24 text-[11px] text-gray-400">{comp.label}</span>
                            <div className="flex-1 h-2 bg-surface-500 rounded-full overflow-hidden">
                              <div className="h-full rounded-full transition-all" style={{ width: `${comp.score}%`, backgroundColor: comp.color }} />
                            </div>
                            <span className="w-8 text-right font-mono text-[11px] text-gray-300">{comp.score}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Sectors to watch */}
                    <div>
                      <h4 className="mb-3 text-xs font-semibold uppercase tracking-wider text-gray-500">Sectores a vigilar</h4>
                      <div className="space-y-1.5 max-h-48 overflow-y-auto">
                        {esc.resultado.sectores_vigilar.map((s, i) => (
                          <div key={i} className="flex items-start gap-2 text-[11px]">
                            <Target size={10} className="mt-0.5 flex-shrink-0 text-red-400" />
                            <span className="text-gray-300">{s}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Technical description */}
                  <div className="mt-5 rounded-lg border border-white/5 bg-surface-600/50 p-4">
                    <h4 className="mb-2 text-xs font-semibold text-gray-400">Descripción técnica</h4>
                    <p className="text-xs leading-relaxed text-gray-300">{esc.resultado.descripcion_tecnica}</p>
                  </div>

                  {/* Limitations */}
                  <div className="mt-3 grid grid-cols-1 gap-3 lg:grid-cols-2">
                    <div className="rounded-lg border border-orange-500/20 bg-orange-500/5 p-3">
                      <h5 className="mb-2 text-[10px] font-semibold uppercase tracking-wider text-orange-400">Limitaciones</h5>
                      <ul className="space-y-1">
                        {esc.resultado.limitaciones.map((l, i) => (
                          <li key={i} className="flex gap-2 text-[10px] text-gray-400">
                            <span className="text-orange-400">•</span>{l}
                          </li>
                        ))}
                      </ul>
                    </div>
                    <div className="rounded-lg border border-brand-cyan/20 bg-brand-cyan/5 p-3">
                      <h5 className="mb-2 text-[10px] font-semibold uppercase tracking-wider text-brand-cyan">Recomendaciones</h5>
                      <ul className="space-y-1">
                        {esc.resultado.recomendaciones.map((r, i) => (
                          <li key={i} className="flex gap-2 text-[10px] text-gray-400">
                            <span className="text-brand-cyan">→</span>{r}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  <div className="mt-3 flex justify-end">
                    <UncertaintyBadge level={esc.resultado.certainty} size="md" />
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {activeTab === 'custom' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          {/* Controls */}
          <div className="card-glow p-5 space-y-5">
            <h3 className="text-sm font-semibold text-white">Variables del escenario</h3>

            {[
              { label: 'Lluvia acumulada (mm)', key: 'lluvia_mm', min: 0, max: 300, step: 5, unit: 'mm' },
              { label: 'Duración lluvia (h)', key: 'duracion_h', min: 1, max: 48, step: 1, unit: 'h' },
              { label: 'Caudal ingreso al dique (m³/s)', key: 'caudal_ingreso', min: 50, max: 800, step: 10, unit: 'm³/s' },
              { label: 'Caudal erogación (m³/s)', key: 'caudal_egreso', min: 50, max: 1300, step: 10, unit: 'm³/s' },
              { label: 'Aporte cuencas intermedias (m³/s)', key: 'aporte_intermedias', min: 0, max: 500, step: 10, unit: 'm³/s' },
              { label: 'Saturación del terreno (%)', key: 'saturacion', min: 0, max: 100, step: 5, unit: '%' },
            ].map((slider) => (
              <div key={slider.key}>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-gray-400">{slider.label}</span>
                  <span className="font-mono text-brand-cyan">
                    {(custom as any)[slider.key]} {slider.unit}
                  </span>
                </div>
                <input
                  type="range"
                  min={slider.min}
                  max={slider.max}
                  step={slider.step}
                  value={(custom as any)[slider.key]}
                  onChange={(e) => setCustom({ ...custom, [slider.key]: Number(e.target.value) })}
                  className="w-full accent-brand-cyan"
                />
              </div>
            ))}

            {/* Weight adjustment */}
            <div className="border-t border-white/5 pt-4">
              <h4 className="mb-3 text-xs font-semibold text-gray-400">Pesos del score compuesto</h4>
              {Object.entries(weights).map(([key, val]) => (
                <div key={key} className="flex items-center gap-3 mb-2">
                  <span className="w-28 text-[11px] text-gray-400 capitalize">{key}</span>
                  <input
                    type="range"
                    min={0}
                    max={1}
                    step={0.05}
                    value={val}
                    onChange={(e) => setWeights({ ...weights, [key]: Number(e.target.value) })}
                    className="flex-1 accent-brand-blue"
                  />
                  <span className="w-10 text-right font-mono text-[11px] text-gray-300">
                    {(val * 100).toFixed(0)}%
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Results */}
          <div className="space-y-4">
            {/* Score card */}
            <div className="card-glow p-5">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-sm font-semibold text-white">Resultado del escenario</h3>
                <UncertaintyBadge level="escenario_exploratorio" size="sm" />
              </div>

              <div className="flex items-center gap-4 mb-4">
                <span className="text-5xl font-bold text-white">{customScore.score_total}</span>
                <div>
                  <RiskSemaphore level={customScore.nivel_riesgo} size="lg" />
                  <p className="mt-1 text-xs text-gray-500">
                    Caudal total: <span className="font-mono text-brand-cyan">{customScore.caudal_total} m³/s</span>
                  </p>
                </div>
              </div>

              <div className="flex gap-3 mb-4">
                <div className={`flex-1 rounded-lg p-2 text-center text-xs ${customScore.supera_cauce ? 'bg-yellow-500/10 text-yellow-400' : 'bg-green-500/10 text-green-400'}`}>
                  {customScore.supera_cauce ? '⚠ Supera cauce (250)' : '✓ En cauce'}
                </div>
                <div className={`flex-1 rounded-lg p-2 text-center text-xs ${customScore.supera_desborde ? 'bg-red-500/10 text-red-400' : 'bg-green-500/10 text-green-400'}`}>
                  {customScore.supera_desborde ? '🔴 DESBORDE (>315)' : '✓ Sin desborde'}
                </div>
              </div>

              {/* Radar chart */}
              <ResponsiveContainer width="100%" height={220}>
                <RadarChart data={radarData}>
                  <PolarGrid stroke="rgba(255,255,255,0.1)" />
                  <PolarAngleAxis dataKey="subject" tick={{ fontSize: 10, fill: '#9ca3af' }} />
                  <PolarRadiusAxis angle={90} domain={[0, 100]} tick={{ fontSize: 9 }} />
                  <Radar
                    name="Score"
                    dataKey="value"
                    stroke="#0066FF"
                    fill="#0066FF"
                    fillOpacity={0.2}
                    strokeWidth={2}
                  />
                </RadarChart>
              </ResponsiveContainer>
            </div>

            {/* Component scores */}
            <div className="card-glow p-5">
              <h4 className="mb-3 text-xs font-semibold text-gray-400">Componentes del score</h4>
              <div className="space-y-2">
                {[
                  { label: 'Lluvia', score: customScore.score_lluvia, color: '#2EB1FF' },
                  { label: 'Hidrológico', score: customScore.score_hidrologico, color: '#0066FF' },
                  { label: 'Territorial', score: customScore.score_territorial, color: '#a855f7' },
                  { label: 'Histórico', score: customScore.score_historico, color: '#f59e0b' },
                  { label: 'Vulnerabilidad', score: customScore.score_vulnerabilidad, color: '#ef4444' },
                ].map((comp) => (
                  <div key={comp.label} className="flex items-center gap-3">
                    <span className="w-24 text-[11px] text-gray-400">{comp.label}</span>
                    <div className="flex-1 h-2.5 bg-surface-500 rounded-full overflow-hidden">
                      <div className="h-full rounded-full transition-all duration-500" style={{ width: `${comp.score}%`, backgroundColor: comp.color }} />
                    </div>
                    <span className="w-10 text-right font-mono text-xs text-gray-300">{comp.score}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
