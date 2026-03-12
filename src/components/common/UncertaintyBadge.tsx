import { CERTAINTY_LABELS, CERTAINTY_COLORS, type CertaintyLevel } from '../../types';
import { Info } from 'lucide-react';

interface Props {
  level: CertaintyLevel;
  size?: 'sm' | 'md';
  showTooltip?: boolean;
}

const TOOLTIPS: Record<CertaintyLevel, string> = {
  dato_confirmado: 'Información verificada por fuente oficial con unidad y fecha.',
  dato_historico: 'Registro proveniente de series temporales o archivos previos.',
  inferencia_tecnica: 'Deducción basada en principios hidráulicos/hidrológicos aplicados a datos parciales.',
  escenario_exploratorio: 'Hipótesis para planificación. No constituye predicción calibrada.',
  estimacion_preliminar: 'Aproximación cuantitativa sujeta a alta incertidumbre.',
  dato_faltante: 'Información requerida no disponible. Brecha crítica para precisión.',
};

export default function UncertaintyBadge({ level, size = 'sm', showTooltip = true }: Props) {
  const color = CERTAINTY_COLORS[level];
  const label = CERTAINTY_LABELS[level];

  return (
    <span className="group relative inline-flex items-center gap-1">
      <span
        className={`inline-flex items-center gap-1 rounded-full font-medium ${
          size === 'sm' ? 'px-2 py-0.5 text-[10px]' : 'px-3 py-1 text-xs'
        }`}
        style={{
          backgroundColor: `${color}15`,
          color: color,
          border: `1px solid ${color}40`,
        }}
      >
        <span
          className="inline-block rounded-full"
          style={{
            width: size === 'sm' ? 5 : 6,
            height: size === 'sm' ? 5 : 6,
            backgroundColor: color,
          }}
        />
        {label}
      </span>
      {showTooltip && (
        <span className="pointer-events-none absolute bottom-full left-1/2 z-50 mb-2 -translate-x-1/2 whitespace-nowrap rounded-lg border border-white/10 bg-surface-600 px-3 py-2 text-xs text-gray-300 opacity-0 shadow-lg transition-opacity group-hover:opacity-100">
          {TOOLTIPS[level]}
        </span>
      )}
    </span>
  );
}
