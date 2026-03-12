import clsx from 'clsx';

interface Props {
  level: 'bajo' | 'moderado' | 'alto' | 'muy_alto' | 'critico';
  size?: 'sm' | 'md' | 'lg';
  showLabel?: boolean;
  animated?: boolean;
}

const RISK_CONFIG = {
  bajo: { color: '#22c55e', label: 'BAJO', bg: 'rgba(34,197,94,0.12)' },
  moderado: { color: '#f59e0b', label: 'MODERADO', bg: 'rgba(245,158,11,0.12)' },
  alto: { color: '#f97316', label: 'ALTO', bg: 'rgba(249,115,22,0.12)' },
  muy_alto: { color: '#ef4444', label: 'MUY ALTO', bg: 'rgba(239,68,68,0.12)' },
  critico: { color: '#dc2626', label: 'CRÍTICO', bg: 'rgba(220,38,38,0.15)' },
};

export default function RiskSemaphore({ level, size = 'md', showLabel = true, animated = true }: Props) {
  const config = RISK_CONFIG[level];
  const dotSize = size === 'sm' ? 'w-3 h-3' : size === 'md' ? 'w-4 h-4' : 'w-6 h-6';
  const textSize = size === 'sm' ? 'text-[10px]' : size === 'md' ? 'text-xs' : 'text-sm';

  return (
    <div
      className={clsx('inline-flex items-center gap-2 rounded-lg px-3 py-1.5', textSize)}
      style={{ backgroundColor: config.bg, border: `1px solid ${config.color}30` }}
    >
      <span className="relative flex">
        <span
          className={clsx(dotSize, 'rounded-full')}
          style={{ backgroundColor: config.color }}
        />
        {animated && (level === 'alto' || level === 'muy_alto' || level === 'critico') && (
          <span
            className={clsx(dotSize, 'absolute inset-0 animate-ping rounded-full')}
            style={{ backgroundColor: config.color, opacity: 0.4 }}
          />
        )}
      </span>
      {showLabel && (
        <span className="font-semibold tracking-wider" style={{ color: config.color }}>
          {config.label}
        </span>
      )}
    </div>
  );
}
