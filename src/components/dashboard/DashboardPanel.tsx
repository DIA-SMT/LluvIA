import {
  Droplets,
  ArrowDownToLine,
  ArrowUpFromLine,
  Activity,
  Gauge,
  ShieldAlert,
  AlertTriangle,
  CloudRain,
  TrendingUp,
} from 'lucide-react';
import MetricCard from '../common/MetricCard';
import UncertaintyBadge from '../common/UncertaintyBadge';
import RiskSemaphore from '../common/RiskSemaphore';
import {
  hydrologicalMeasurements,
  currentSystemState,
  SYSTEM_CONSTANTS,
  rainfallEvents,
} from '../../data/mockData';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  Legend,
} from 'recharts';

export default function DashboardPanel() {
  const latest = hydrologicalMeasurements[hydrologicalMeasurements.length - 1];
  const previous = hydrologicalMeasurements[hydrologicalMeasurements.length - 2];

  const lluviaAcumulada5dias = rainfallEvents
    .filter((r) => r.fecha >= '2026-03-08')
    .reduce((sum, r) => sum + r.acumulado_mm, 0);

  const chartData = hydrologicalMeasurements.map((m) => ({
    time: new Date(m.timestamp).toLocaleTimeString('es-AR', { hour: '2-digit', minute: '2-digit', day: '2-digit' }),
    ingreso: m.caudal_ingreso,
    egreso: m.caudal_egreso,
    nivel: m.nivel_embalse,
    lluvia: m.lluvia_mm,
    diferencia: m.diferencia,
  }));

  const alerts = currentSystemState.alerts.filter((a) => a.active);
  const umbralDesborde = SYSTEM_CONSTANTS.rio_sali.umbral_desborde_m3s;
  const capacidadCauce = SYSTEM_CONSTANTS.rio_sali.capacidad_cauce_m3s;
  const caudal_total_actual = (latest.caudal_egreso || 0) + 30; // +30 estimado cuencas intermedias

  return (
    <div className="animate-fade-in space-y-6">
      {/* Top metrics */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4 xl:grid-cols-5">
        <MetricCard
          title="Lluvia Acumulada (5d)"
          value={lluviaAcumulada5dias}
          unit="mm"
          icon={CloudRain}
          iconColor="#2EB1FF"
          trend="up"
          trendValue="+35mm hoy"
          certainty="estimacion_preliminar"
        />
        <MetricCard
          title="Caudal Ingreso"
          value={latest.caudal_ingreso ?? '–'}
          unit="m³/s"
          icon={ArrowDownToLine}
          iconColor="#0066FF"
          trend={
            latest.caudal_ingreso! > (previous?.caudal_ingreso || 0) ? 'up' : 'down'
          }
          trendValue={`${Math.abs((latest.caudal_ingreso || 0) - (previous?.caudal_ingreso || 0))} m³/s`}
          certainty={latest.certainty}
        />
        <MetricCard
          title="Caudal Erogación"
          value={latest.caudal_egreso ?? '–'}
          unit="m³/s"
          icon={ArrowUpFromLine}
          iconColor="#F4DC00"
          trend="stable"
          trendValue="estable"
          certainty={latest.certainty}
        />
        <MetricCard
          title="Diferencia (I-E)"
          value={`+${latest.diferencia ?? '–'}`}
          unit="m³/s"
          icon={Activity}
          iconColor="#22c55e"
          subtitle="Laminación activa"
          certainty="inferencia_tecnica"
        />
        <MetricCard
          title="Nivel Embalse"
          value={latest.nivel_embalse ?? '–'}
          unit="msnm"
          icon={Gauge}
          iconColor="#a855f7"
          subtitle={`Cota espera: ${SYSTEM_CONSTANTS.embalse.cota_espera_crecientes}`}
          certainty={latest.certainty}
        />
      </div>

      {/* Charts row */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        {/* Caudales chart */}
        <div className="card-glow p-5">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="text-sm font-semibold text-white">Caudales — Ingreso vs Erogación</h3>
            <UncertaintyBadge level="dato_historico" size="sm" />
          </div>
          <ResponsiveContainer width="100%" height={240}>
            <AreaChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
              <XAxis dataKey="time" tick={{ fontSize: 10 }} interval={2} />
              <YAxis tick={{ fontSize: 10 }} />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#151d30',
                  border: '1px solid rgba(46,177,255,0.3)',
                  borderRadius: 8,
                  fontSize: 12,
                }}
              />
              <defs>
                <linearGradient id="gradIngreso" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#0066FF" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#0066FF" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="gradEgreso" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#F4DC00" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#F4DC00" stopOpacity={0} />
                </linearGradient>
              </defs>
              <Area type="monotone" dataKey="ingreso" stroke="#0066FF" fill="url(#gradIngreso)" strokeWidth={2} name="Ingreso" />
              <Area type="monotone" dataKey="egreso" stroke="#F4DC00" fill="url(#gradEgreso)" strokeWidth={2} name="Erogación" />
              <Legend />
            </AreaChart>
          </ResponsiveContainer>
          {/* Reference lines info */}
          <div className="mt-3 flex items-center gap-4 border-t border-white/5 pt-3 text-[10px] text-gray-500">
            <span>Capacidad cauce: <strong className="text-gray-300">{capacidadCauce} m³/s</strong></span>
            <span>Umbral desborde: <strong className="text-red-400">{umbralDesborde} m³/s</strong></span>
            <span>Vertedero máx: <strong className="text-gray-300">{SYSTEM_CONSTANTS.embalse.vertedero_max_m3s} m³/s</strong></span>
          </div>
        </div>

        {/* Lluvia + Nivel chart */}
        <div className="card-glow p-5">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="text-sm font-semibold text-white">Lluvia y Nivel del Embalse</h3>
            <UncertaintyBadge level="dato_historico" size="sm" />
          </div>
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
              <XAxis dataKey="time" tick={{ fontSize: 10 }} interval={2} />
              <YAxis yAxisId="left" tick={{ fontSize: 10 }} />
              <YAxis yAxisId="right" orientation="right" tick={{ fontSize: 10 }} domain={[604, 606]} />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#151d30',
                  border: '1px solid rgba(46,177,255,0.3)',
                  borderRadius: 8,
                  fontSize: 12,
                }}
              />
              <Bar yAxisId="left" dataKey="lluvia" fill="#2EB1FF" opacity={0.7} name="Lluvia (mm)" radius={[2, 2, 0, 0]} />
              <Area yAxisId="right" type="monotone" dataKey="nivel" stroke="#a855f7" fill="none" strokeWidth={2} name="Nivel (msnm)" />
              <Legend />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Bottom row: Alerts + Observations + System Status */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Alerts */}
        <div className="card-glow p-5">
          <h3 className="mb-4 flex items-center gap-2 text-sm font-semibold text-white">
            <AlertTriangle size={16} className="text-brand-yellow" />
            Alertas Activas
          </h3>
          <div className="space-y-3">
            {alerts.map((alert) => (
              <div
                key={alert.id}
                className={`rounded-lg p-3 ${
                  alert.type === 'critical'
                    ? 'risk-gradient-critical'
                    : alert.type === 'danger'
                    ? 'risk-gradient-high'
                    : alert.type === 'warning'
                    ? 'risk-gradient-moderate'
                    : 'risk-gradient-low'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <p className="text-xs font-medium text-gray-200">{alert.title}</p>
                  <UncertaintyBadge level={alert.certainty} size="sm" showTooltip={false} />
                </div>
                <p className="mt-1 text-[11px] text-gray-400">{alert.message}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Observations */}
        <div className="card-glow p-5">
          <h3 className="mb-4 flex items-center gap-2 text-sm font-semibold text-white">
            <ShieldAlert size={16} className="text-brand-cyan" />
            Observaciones Destacadas
          </h3>
          <ul className="space-y-3">
            {currentSystemState.observations.map((obs, i) => (
              <li key={i} className="flex gap-3 text-xs text-gray-300">
                <span className="mt-1 h-1.5 w-1.5 flex-shrink-0 rounded-full bg-brand-cyan" />
                {obs}
              </li>
            ))}
          </ul>
        </div>

        {/* Quick system status */}
        <div className="card-glow p-5">
          <h3 className="mb-4 flex items-center gap-2 text-sm font-semibold text-white">
            <TrendingUp size={16} className="text-brand-blue" />
            Estado del Sistema
          </h3>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs text-gray-400">Caudal total estimado en SMT</span>
              <span className="text-sm font-semibold text-white">{caudal_total_actual} m³/s</span>
            </div>
            <div className="relative h-3 rounded-full bg-surface-500">
              <div
                className="absolute inset-y-0 left-0 rounded-full bg-gradient-to-r from-green-500 via-yellow-500 to-red-500"
                style={{ width: `${Math.min((caudal_total_actual / umbralDesborde) * 100, 100)}%` }}
              />
              <div
                className="absolute top-1/2 h-5 w-0.5 -translate-y-1/2 bg-white"
                style={{ left: `${(capacidadCauce / umbralDesborde) * 100}%` }}
                title={`Capacidad cauce: ${capacidadCauce} m³/s`}
              />
            </div>
            <div className="flex justify-between text-[10px] text-gray-500">
              <span>0</span>
              <span className="text-yellow-400">{capacidadCauce} (cauce)</span>
              <span className="text-red-400">{umbralDesborde} (desborde)</span>
            </div>

            <div className="space-y-2 border-t border-white/5 pt-3">
              <div className="flex items-center justify-between text-xs">
                <span className="text-gray-400">Retención actual</span>
                <span className="font-mono text-green-400">+{latest.diferencia} m³/s</span>
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="text-gray-400">Almacenamiento/día</span>
                <span className="font-mono text-gray-300">{((latest.diferencia || 0) * 86400 / 1e6).toFixed(1)} hm³</span>
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="text-gray-400">Tiempo onda al Pte. L. Córdoba</span>
                <span className="font-mono text-gray-300">{SYSTEM_CONSTANTS.rio_sali.tiempo_viaje_onda_h_min}–{SYSTEM_CONSTANTS.rio_sali.tiempo_viaje_onda_h_max} h</span>
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="text-gray-400">Margen hasta desborde</span>
                <span className="font-mono text-brand-yellow">{umbralDesborde - caudal_total_actual} m³/s</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
