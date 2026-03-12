import { useLocation } from 'react-router-dom';
import { Bell, Clock, Shield, AlertTriangle } from 'lucide-react';
import { currentSystemState } from '../../data/mockData';
import RiskSemaphore from '../common/RiskSemaphore';

const PAGE_TITLES: Record<string, string> = {
  '/': 'Panel Principal',
  '/mapa': 'Mapa Georreferenciado',
  '/datos': 'Carga de Datos',
  '/historico': 'Análisis Histórico',
  '/escenarios': 'Constructor de Escenarios',
  '/ia': 'Análisis Asistido por IA',
  '/reportes': 'Reportes e Insumos',
};

const STATUS_MAP = {
  normal: { label: 'bajo', riskLevel: 'bajo' as const },
  alerta: { label: 'moderado', riskLevel: 'moderado' as const },
  critico: { label: 'alto', riskLevel: 'alto' as const },
  emergencia: { label: 'critico', riskLevel: 'critico' as const },
};

export default function Header() {
  const location = useLocation();
  const title = PAGE_TITLES[location.pathname] || 'LluvIA';
  const status = STATUS_MAP[currentSystemState.status];
  const activeAlerts = currentSystemState.alerts.filter((a) => a.active).length;
  const lastUpdate = new Date(currentSystemState.lastUpdate);

  return (
    <header className="flex h-16 items-center justify-between border-b border-white/5 bg-surface-800/80 px-6 backdrop-blur-sm">
      {/* Left: Page title */}
      <div className="flex items-center gap-4">
        <h2 className="text-lg font-semibold text-white">{title}</h2>
        <div className="h-5 w-px bg-white/10" />
        <RiskSemaphore level={status.riskLevel} size="sm" />
      </div>

      {/* Right: Status indicators */}
      <div className="flex items-center gap-4">
        {/* Alerts */}
        <div className="relative flex items-center gap-2 rounded-lg border border-white/5 bg-surface-700/50 px-3 py-1.5">
          <Bell size={14} className="text-gray-400" />
          <span className="text-xs text-gray-300">{activeAlerts} alertas</span>
          {activeAlerts > 0 && (
            <span className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-brand-yellow text-[9px] font-bold text-surface-900">
              {activeAlerts}
            </span>
          )}
        </div>

        {/* Last update */}
        <div className="flex items-center gap-2 rounded-lg border border-white/5 bg-surface-700/50 px-3 py-1.5">
          <Clock size={14} className="text-gray-400" />
          <span className="text-xs text-gray-300">
            {lastUpdate.toLocaleDateString('es-AR', { day: '2-digit', month: '2-digit' })}{' '}
            {lastUpdate.toLocaleTimeString('es-AR', { hour: '2-digit', minute: '2-digit' })}
          </span>
        </div>

        {/* System status */}
        <div className="flex items-center gap-2 rounded-lg border border-brand-blue/20 bg-brand-blue/5 px-3 py-1.5">
          <Shield size={14} className="text-brand-cyan" />
          <span className="text-xs font-medium text-brand-cyan">Operativo</span>
        </div>
      </div>
    </header>
  );
}
