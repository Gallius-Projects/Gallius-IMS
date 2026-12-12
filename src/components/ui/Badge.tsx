import type { AssetStatus, AssetCondition } from '../../types/asset';
import { STATUS_BG, CONDITION_BG } from '../../types/asset';

interface StatusBadgeProps {
  status: AssetStatus | boolean;
  size?: 'sm' | 'md';
}

export function StatusBadge({ status, size = 'md' }: StatusBadgeProps) {
  const sizeClass = size === 'sm' ? 'text-[10px] px-1.5 py-0.5' : 'text-xs px-2.5 py-1';
  return (
    <span
      className={`inline-flex items-center rounded-full font-semibold ${sizeClass} ${
        STATUS_BG[typeof status === 'boolean' ? (status ? 'Active' : 'Inactive') : status]
      }`}
    >
      <span
        className="mr-1.5 inline-block h-1.5 w-1.5 rounded-full"
        style={{
          backgroundColor:
            status === 'SPARE' || status
              ? '#10B981' // lightgreen
              : status === 'DEPLOYED'
                ? '#3B82F6' // lightblue
                : status === 'DONATED'
                  ? '#F59E0B' // orange
                  : status === 'DISPOSED'
                    ? '#787777' // gray
                    : '#EF4444', // red
        }}
      />
      {typeof status === 'string' ? status : status === true ? 'Active' : 'Inactive'}
    </span>
  );
}

interface ConditionBadgeProps {
  condition: AssetCondition;
  size?: 'sm' | 'md';
}

export function ConditionBadge({ condition, size = 'md' }: ConditionBadgeProps) {
  const sizeClass = size === 'sm' ? 'text-[10px] px-1.5 py-0.5' : 'text-xs px-2.5 py-1';
  return (
    <span
      className={`inline-flex items-center rounded-full font-semibold ${sizeClass} ${CONDITION_BG[condition]}`}
    >
      {condition}
    </span>
  );
}
