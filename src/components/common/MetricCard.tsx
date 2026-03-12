import type { CertaintyLevel } from '../../types';
import UncertaintyBadge from './UncertaintyBadge';
import type { LucideIcon } from 'lucide-react';
import clsx from 'clsx';

interface Props {
  title: string;
  value: string | number;
  unit?: string;
  icon: LucideIcon;
  iconColor?: string;
  trend?: 'up' | 'down' | 'stable';
  trendValue?: string;
  certainty?: CertaintyLevel;
  alert?: boolean;
  subtitle?: string;
}

export default function MetricCard({
  title,
  value,
  unit,
  icon: Icon,
  iconColor = '#2EB1FF',
  trend,
  trendValue,
  certainty,
  alert,
  subtitle,
}: Props) {
  return (
    <div className={clsx('card-glow p-4 transition-smooth', alert && 'risk-gradient-high')}>
      <div className="mb-3 flex items-start justify-between">
        <div className="flex items-center gap-2">
          <div
            className="flex h-9 w-9 items-center justify-center rounded-lg"
            style={{ backgroundColor: `${iconColor}15` }}
          >
            <Icon size={18} style={{ color: iconColor }} />
          </div>
          <span className="text-xs font-medium uppercase tracking-wider text-gray-400">
            {title}
          </span>
        </div>
        {certainty && <UncertaintyBadge level={certainty} size="sm" />}
      </div>

      <div className="flex items-baseline gap-2">
        <span className="text-2xl font-bold text-white">{value}</span>
        {unit && <span className="text-sm text-gray-400">{unit}</span>}
      </div>

      {(trend || subtitle) && (
        <div className="mt-2 flex items-center gap-2">
          {trend && (
            <span
              className={clsx(
                'inline-flex items-center gap-1 text-xs font-medium',
                trend === 'up' && 'text-red-400',
                trend === 'down' && 'text-green-400',
                trend === 'stable' && 'text-gray-400'
              )}
            >
              {trend === 'up' && '▲'}
              {trend === 'down' && '▼'}
              {trend === 'stable' && '–'}
              {trendValue}
            </span>
          )}
          {subtitle && <span className="text-xs text-gray-500">{subtitle}</span>}
        </div>
      )}
    </div>
  );
}
