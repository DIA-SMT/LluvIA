import { NavLink, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  Map,
  Database,
  History,
  FlaskConical,
  Brain,
  FileText,
  ChevronLeft,
  ChevronRight,
  Droplets,
  PipetteIcon,
  Cpu,
  Clock,
} from 'lucide-react';
import clsx from 'clsx';
import { useState } from 'react';

const NAV_ITEMS = [
  { path: '/', label: 'Dashboard', icon: LayoutDashboard },
  { path: '/mapa', label: 'Mapa', icon: Map },
  { path: '/drenaje', label: 'Drenaje', icon: PipetteIcon },
  { path: '/modelos', label: 'Modelos HEC', icon: Cpu },
  { path: '/multitemporal', label: 'Multitemporal', icon: Clock },
  { path: '/datos', label: 'Datos', icon: Database },
  { path: '/historico', label: 'Histórico', icon: History },
  { path: '/escenarios', label: 'Escenarios', icon: FlaskConical },
  { path: '/ia', label: 'IA / Análisis', icon: Brain },
  { path: '/reportes', label: 'Reportes', icon: FileText },
];

export default function Sidebar() {
  const [collapsed, setCollapsed] = useState(false);
  const location = useLocation();

  return (
    <aside
      className={clsx(
        'relative flex h-screen flex-col border-r border-white/5 bg-surface-800 transition-all duration-300',
        collapsed ? 'w-16' : 'w-56'
      )}
    >
      {/* Logo */}
      <div className="flex h-16 items-center gap-3 border-b border-white/5 px-4">
        <div className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-brand-blue to-brand-cyan">
          <Droplets size={20} className="text-white" />
        </div>
        {!collapsed && (
          <div className="overflow-hidden">
            <h1 className="text-lg font-bold text-white">
              Lluv<span className="text-brand-cyan">IA</span>
            </h1>
            <p className="truncate text-[9px] font-medium uppercase tracking-widest text-gray-500">
              Riesgo Hídrico
            </p>
          </div>
        )}
      </div>

      {/* Navigation */}
      <nav className="flex-1 space-y-1 px-2 py-4">
        {NAV_ITEMS.map((item) => {
          const isActive = location.pathname === item.path;
          return (
            <NavLink
              key={item.path}
              to={item.path}
              className={clsx(
                'group flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-all duration-200',
                isActive
                  ? 'bg-brand-blue/10 text-brand-cyan shadow-glow'
                  : 'text-gray-400 hover:bg-white/5 hover:text-gray-200'
              )}
            >
              <item.icon
                size={18}
                className={clsx(
                  'flex-shrink-0 transition-colors',
                  isActive ? 'text-brand-cyan' : 'text-gray-500 group-hover:text-gray-300'
                )}
              />
              {!collapsed && <span>{item.label}</span>}
              {isActive && !collapsed && (
                <span className="ml-auto h-1.5 w-1.5 rounded-full bg-brand-cyan" />
              )}
            </NavLink>
          );
        })}
      </nav>

      {/* System info */}
      {!collapsed && (
        <div className="border-t border-white/5 p-4">
          <div className="rounded-lg bg-surface-700/50 p-3">
            <p className="text-[10px] font-medium uppercase tracking-wider text-gray-500">
              Sistema
            </p>
            <p className="mt-1 text-xs text-gray-300">Río Salí / El Cadillal</p>
            <p className="text-[10px] text-gray-500">AMeT — Tucumán</p>
          </div>
        </div>
      )}

      {/* Collapse toggle */}
      <button
        onClick={() => setCollapsed(!collapsed)}
        className="absolute -right-3 top-20 flex h-6 w-6 items-center justify-center rounded-full border border-white/10 bg-surface-700 text-gray-400 transition-colors hover:text-brand-cyan"
      >
        {collapsed ? <ChevronRight size={12} /> : <ChevronLeft size={12} />}
      </button>
    </aside>
  );
}
