import { useState } from 'react';
import {
  FileText,
  Download,
  Printer,
  Copy,
  Calendar,
  MapPin,
  BarChart3,
  AlertTriangle,
  CheckCircle,
  FileDown,
} from 'lucide-react';
import UncertaintyBadge from '../common/UncertaintyBadge';
import RiskSemaphore from '../common/RiskSemaphore';
import {
  hydrologicalMeasurements,
  currentSystemState,
  SYSTEM_CONSTANTS,
  defaultScenarios,
  neighborhoods,
  criticalPoints,
} from '../../data/mockData';

type ReportType = 'resumen' | 'escenario' | 'ficha' | 'tecnico';

export default function ReportGenerator() {
  const [selectedType, setSelectedType] = useState<ReportType>('resumen');
  const [selectedScenario, setSelectedScenario] = useState(defaultScenarios[0].id);
  const [generating, setGenerating] = useState(false);
  const [generated, setGenerated] = useState(false);

  const latest = hydrologicalMeasurements[hydrologicalMeasurements.length - 1];
  const scenario = defaultScenarios.find((s) => s.id === selectedScenario) || defaultScenarios[0];
  const totalFamilias = neighborhoods.reduce((sum, n) => sum + n.familias_estimadas, 0);
  const totalPersonas = neighborhoods.reduce((sum, n) => sum + n.personas_estimadas, 0);

  const handleGenerate = () => {
    setGenerating(true);
    setTimeout(() => {
      setGenerating(false);
      setGenerated(true);
    }, 1500);
  };

  const handlePrint = () => {
    window.print();
  };

  const handleCopy = () => {
    const el = document.getElementById('report-content');
    if (el) {
      navigator.clipboard.writeText(el.innerText);
    }
  };

  return (
    <div className="animate-fade-in space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-white">Reportes e Insumos</h2>
          <p className="mt-1 text-sm text-gray-400">
            Generación de salidas técnicas para informes y documentación.
          </p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={handleCopy}
            className="flex items-center gap-2 rounded-lg border border-white/10 px-4 py-2 text-xs text-gray-400 hover:text-white"
          >
            <Copy size={14} /> Copiar texto
          </button>
          <button
            onClick={handlePrint}
            className="flex items-center gap-2 rounded-lg border border-white/10 px-4 py-2 text-xs text-gray-400 hover:text-white no-print"
          >
            <Printer size={14} /> Imprimir
          </button>
        </div>
      </div>

      {/* Report type selector */}
      <div className="flex gap-3 no-print">
        {([
          { id: 'resumen' as const, label: 'Resumen ejecutivo', icon: FileText },
          { id: 'escenario' as const, label: 'Ficha de escenario', icon: BarChart3 },
          { id: 'ficha' as const, label: 'Ficha de situación', icon: MapPin },
          { id: 'tecnico' as const, label: 'Bloque técnico', icon: AlertTriangle },
        ]).map((rt) => (
          <button
            key={rt.id}
            onClick={() => { setSelectedType(rt.id); setGenerated(false); }}
            className={`flex items-center gap-2 rounded-lg px-4 py-2.5 text-xs font-medium transition-colors ${
              selectedType === rt.id
                ? 'bg-brand-blue/20 text-brand-cyan border border-brand-cyan/30'
                : 'border border-white/5 text-gray-500 hover:text-gray-300'
            }`}
          >
            <rt.icon size={14} />
            {rt.label}
          </button>
        ))}
      </div>

      {/* Scenario selector for scenario report */}
      {selectedType === 'escenario' && (
        <div className="card-glow p-4 no-print">
          <h4 className="mb-3 text-xs font-semibold text-gray-400">Seleccioná el escenario a reportar</h4>
          <div className="flex gap-3">
            {defaultScenarios.map((esc) => (
              <button
                key={esc.id}
                onClick={() => { setSelectedScenario(esc.id); setGenerated(false); }}
                className={`rounded-lg px-4 py-2 text-xs transition-colors ${
                  selectedScenario === esc.id
                    ? 'bg-brand-blue/20 text-brand-cyan'
                    : 'bg-surface-600 text-gray-500 hover:text-gray-300'
                }`}
              >
                {esc.nombre.split(':')[0]}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Generate button */}
      {!generated && (
        <div className="flex justify-center no-print">
          <button
            onClick={handleGenerate}
            disabled={generating}
            className="flex items-center gap-3 rounded-xl bg-gradient-to-r from-brand-blue to-brand-cyan px-8 py-3 text-sm font-semibold text-white shadow-glow transition-all hover:shadow-glow-lg disabled:opacity-50"
          >
            {generating ? (
              <>
                <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                Generando...
              </>
            ) : (
              <>
                <FileDown size={18} />
                Generar reporte
              </>
            )}
          </button>
        </div>
      )}

      {/* Generated report */}
      {generated && (
        <div id="report-content" className="card-glow p-8 space-y-6">
          {/* Report header */}
          <div className="border-b border-white/10 pb-6">
            <div className="flex items-center gap-3 mb-2">
              <div className="h-1 w-12 bg-gradient-to-r from-brand-blue to-brand-cyan rounded-full" />
              <span className="text-[10px] font-semibold uppercase tracking-widest text-brand-cyan">
                LluvIA — Plataforma de Análisis de Riesgo Hídrico
              </span>
            </div>
            <h1 className="text-2xl font-bold text-white">
              {selectedType === 'resumen' && 'Resumen Ejecutivo — Estado de Situación Hídrica'}
              {selectedType === 'escenario' && `Ficha de Escenario — ${scenario.nombre}`}
              {selectedType === 'ficha' && 'Ficha de Situación — Sistema Cadillal / Río Salí'}
              {selectedType === 'tecnico' && 'Bloque Técnico — Análisis de Riesgo Hídrico'}
            </h1>
            <div className="mt-2 flex items-center gap-4 text-xs text-gray-500">
              <span className="flex items-center gap-1">
                <Calendar size={12} />
                {new Date().toLocaleDateString('es-AR', { day: '2-digit', month: 'long', year: 'numeric' })}
              </span>
              <span className="flex items-center gap-1">
                <MapPin size={12} />
                Río Salí — AMeT, Tucumán
              </span>
            </div>
          </div>

          {selectedType === 'resumen' && (
            <div className="space-y-6 text-sm leading-relaxed text-gray-300">
              <section>
                <h2 className="mb-2 text-lg font-semibold text-white">1. Situación actual verificada</h2>
                <p>
                  El embalse del Dique Celestino Gelsi (El Cadillal) se encuentra en cota de espera de crecientes
                  ({SYSTEM_CONSTANTS.embalse.cota_espera_crecientes} msnm) con un caudal de ingreso aproximado de{' '}
                  {latest.caudal_ingreso} m³/s y una erogación regulada de {latest.caudal_egreso} m³/s.
                  La retención neta de {latest.diferencia} m³/s indica función de laminación activa.
                </p>
                <div className="mt-2 inline-block"><UncertaintyBadge level="dato_confirmado" size="sm" /></div>
              </section>

              <section>
                <h2 className="mb-2 text-lg font-semibold text-white">2. Márgenes de seguridad</h2>
                <table className="w-full text-xs mt-2">
                  <thead>
                    <tr className="border-b border-white/10 text-left text-gray-500">
                      <th className="pb-2">Parámetro</th>
                      <th className="pb-2">Valor</th>
                      <th className="pb-2">Referencia</th>
                    </tr>
                  </thead>
                  <tbody className="text-gray-300">
                    <tr className="border-b border-white/5">
                      <td className="py-2">Caudal total estimado en SMT</td>
                      <td className="py-2 font-mono">~180 m³/s</td>
                      <td className="py-2"><UncertaintyBadge level="estimacion_preliminar" size="sm" showTooltip={false} /></td>
                    </tr>
                    <tr className="border-b border-white/5">
                      <td className="py-2">Capacidad cauce formativo</td>
                      <td className="py-2 font-mono">{SYSTEM_CONSTANTS.rio_sali.capacidad_cauce_m3s} m³/s</td>
                      <td className="py-2"><UncertaintyBadge level="dato_confirmado" size="sm" showTooltip={false} /></td>
                    </tr>
                    <tr className="border-b border-white/5">
                      <td className="py-2">Umbral de desborde</td>
                      <td className="py-2 font-mono text-red-400">{SYSTEM_CONSTANTS.rio_sali.umbral_desborde_m3s} m³/s</td>
                      <td className="py-2"><UncertaintyBadge level="dato_confirmado" size="sm" showTooltip={false} /></td>
                    </tr>
                  </tbody>
                </table>
              </section>

              <section>
                <h2 className="mb-2 text-lg font-semibold text-white">3. Población expuesta</h2>
                <p>
                  Se identifican {neighborhoods.length} asentamientos vulnerables en el corredor metropolitano,
                  con un total estimado de {totalFamilias.toLocaleString()} familias (~{totalPersonas.toLocaleString()} personas).
                  El {neighborhoods.filter(n => n.en_planicie_inundacion).length} de estos se encuentran
                  sobre la planicie de inundación geomorfológica del Río Salí.
                </p>
                <div className="mt-2 inline-block"><UncertaintyBadge level="dato_confirmado" size="sm" /></div>
              </section>

              <section>
                <h2 className="mb-2 text-lg font-semibold text-white">4. Alertas activas</h2>
                <ul className="space-y-2">
                  {currentSystemState.alerts.filter(a => a.active).map(alert => (
                    <li key={alert.id} className="flex items-start gap-2">
                      <AlertTriangle size={14} className="mt-0.5 text-brand-yellow flex-shrink-0" />
                      <span>{alert.title}: {alert.message}</span>
                    </li>
                  ))}
                </ul>
              </section>

              <section>
                <h2 className="mb-2 text-lg font-semibold text-white">5. Evaluación de riesgo</h2>
                <div className="flex items-center gap-3 mb-2">
                  <span className="text-gray-400">Estado general:</span>
                  <RiskSemaphore level="moderado" size="md" />
                </div>
                <p>
                  El riesgo actual se categoriza como moderado bajo control operativo. La capacidad de resiliencia
                  del sistema metropolitano ante un incremento rápido de caudales es notablemente deficiente
                  por la ocupación antrópica de planicies de inundación y la obsolescencia de la red de drenaje.
                </p>
              </section>

              <div className="border-t border-white/10 pt-4 mt-6">
                <p className="text-[10px] italic text-gray-600">
                  Documento generado por LluvIA — Plataforma de Análisis de Riesgo Hídrico.
                  Este reporte es un insumo técnico preliminar y no sustituye modelación hidrodinámica calibrada
                  ni evaluación profesional habilitada. Todos los escenarios son exploratorios.
                </p>
              </div>
            </div>
          )}

          {selectedType === 'escenario' && scenario.resultado && (
            <div className="space-y-6 text-sm leading-relaxed text-gray-300">
              <div className="flex items-center gap-4">
                <div>
                  <span className="text-5xl font-bold text-white">{scenario.resultado.score_total}</span>
                  <span className="text-lg text-gray-500">/100</span>
                </div>
                <RiskSemaphore level={scenario.resultado.nivel_riesgo} size="lg" />
                <UncertaintyBadge level={scenario.resultado.certainty} size="md" />
              </div>

              <section>
                <h3 className="mb-2 font-semibold text-white">Descripción</h3>
                <p>{scenario.descripcion}</p>
              </section>

              <section>
                <h3 className="mb-2 font-semibold text-white">Variables de entrada</h3>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div className="rounded-lg bg-surface-600/50 p-3">Lluvia: <strong>{scenario.lluvia_mm}mm / {scenario.duracion_lluvia_h}h</strong></div>
                  <div className="rounded-lg bg-surface-600/50 p-3">Caudal erogación: <strong>{scenario.caudal_egreso} m³/s</strong></div>
                  <div className="rounded-lg bg-surface-600/50 p-3">Aportes intermedios: <strong>{scenario.aporte_cuencas_intermedias} m³/s</strong></div>
                  <div className="rounded-lg bg-surface-600/50 p-3">Caudal total: <strong className="text-brand-cyan">{scenario.resultado.caudal_total_estimado} m³/s</strong></div>
                </div>
              </section>

              <section>
                <h3 className="mb-2 font-semibold text-white">Análisis técnico</h3>
                <p>{scenario.resultado.descripcion_tecnica}</p>
              </section>

              <section>
                <h3 className="mb-2 font-semibold text-white">Sectores a vigilar</h3>
                <ul className="space-y-1">
                  {scenario.resultado.sectores_vigilar.map((s, i) => (
                    <li key={i} className="flex items-start gap-2 text-xs">
                      <span className="text-red-400 mt-0.5">▸</span> {s}
                    </li>
                  ))}
                </ul>
              </section>

              <div className="grid grid-cols-2 gap-4">
                <section className="rounded-lg border border-orange-500/20 bg-orange-500/5 p-4">
                  <h4 className="mb-2 text-xs font-semibold text-orange-400">Limitaciones</h4>
                  <ul className="space-y-1 text-[11px]">
                    {scenario.resultado.limitaciones.map((l, i) => (
                      <li key={i}>• {l}</li>
                    ))}
                  </ul>
                </section>
                <section className="rounded-lg border border-brand-cyan/20 bg-brand-cyan/5 p-4">
                  <h4 className="mb-2 text-xs font-semibold text-brand-cyan">Recomendaciones</h4>
                  <ul className="space-y-1 text-[11px]">
                    {scenario.resultado.recomendaciones.map((r, i) => (
                      <li key={i}>→ {r}</li>
                    ))}
                  </ul>
                </section>
              </div>
            </div>
          )}

          {selectedType === 'ficha' && (
            <div className="space-y-6 text-sm text-gray-300">
              <div className="grid grid-cols-3 gap-4">
                <div className="rounded-lg bg-surface-600/50 p-4 text-center">
                  <p className="text-[10px] uppercase text-gray-500">Nivel embalse</p>
                  <p className="text-2xl font-bold text-white">{latest.nivel_embalse}</p>
                  <p className="text-[10px] text-gray-500">msnm</p>
                </div>
                <div className="rounded-lg bg-surface-600/50 p-4 text-center">
                  <p className="text-[10px] uppercase text-gray-500">Erogación</p>
                  <p className="text-2xl font-bold text-brand-yellow">{latest.caudal_egreso}</p>
                  <p className="text-[10px] text-gray-500">m³/s</p>
                </div>
                <div className="rounded-lg bg-surface-600/50 p-4 text-center">
                  <p className="text-[10px] uppercase text-gray-500">Retención</p>
                  <p className="text-2xl font-bold text-green-400">+{latest.diferencia}</p>
                  <p className="text-[10px] text-gray-500">m³/s</p>
                </div>
              </div>

              <div>
                <h3 className="mb-2 font-semibold text-white">Puntos críticos ({criticalPoints.length})</h3>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  {criticalPoints.filter(cp => cp.riesgo === 'critico' || cp.riesgo === 'alto').map(cp => (
                    <div key={cp.id} className="flex items-center gap-2 rounded-lg bg-surface-600/50 p-2">
                      <span className={`h-2 w-2 rounded-full ${cp.riesgo === 'critico' ? 'bg-red-500' : 'bg-orange-500'}`} />
                      <span>{cp.nombre}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {selectedType === 'tecnico' && (
            <div className="space-y-6 text-sm leading-relaxed text-gray-300">
              <section>
                <h2 className="mb-3 text-lg font-semibold text-white">Matriz de estado cognitivo</h2>
                <table className="w-full text-xs">
                  <thead>
                    <tr className="border-b border-white/10 text-left text-gray-500">
                      <th className="pb-2 w-1/3">Qué sabemos (confirmado)</th>
                      <th className="pb-2 w-1/3">Qué creemos (inferencia)</th>
                      <th className="pb-2 w-1/3">Qué falta verificar</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr className="border-b border-white/5 align-top">
                      <td className="py-3 pr-3">
                        <p>Embalse en cota 605.50 msnm. Erogación 150 m³/s. Capacidad cauce 250 m³/s. Umbral desborde 315 m³/s.</p>
                        <div className="mt-1"><UncertaintyBadge level="dato_confirmado" size="sm" showTooltip={false} /></div>
                      </td>
                      <td className="py-3 pr-3">
                        <p>Erogación &gt;315 m³/s combinada con tormenta urbana causaría desborde + remanso en canales. +12.500 familias expuestas.</p>
                        <div className="mt-1"><UncertaintyBadge level="inferencia_tecnica" size="sm" showTooltip={false} /></div>
                      </td>
                      <td className="py-3">
                        <p>MDT LiDAR. Batimetría actualizada. Curva cota-erogación. Estaciones fluviométricas en tramo urbano. Manning espacializado.</p>
                        <div className="mt-1"><UncertaintyBadge level="dato_faltante" size="sm" showTooltip={false} /></div>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </section>

              <section>
                <h2 className="mb-3 text-lg font-semibold text-white">Nota metodológica</h2>
                <p>
                  Este análisis se basa en datos verificados del Ministerio de Obras Públicas de Tucumán,
                  estudios fluvio-morfológicos del cauce del Río Salí (UNSE/INA), el Plan de Contingencia
                  ante Inundaciones de SMT (2025) y datos del RENABAP (2022/2023).
                  Las estimaciones heurísticas no constituyen resultados de simulación hidrodinámica calibrada.
                  Para validación se requiere modelo 2D (HEC-RAS / Iber) acoplado a MDT LiDAR con calibración instrumental.
                </p>
              </section>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
