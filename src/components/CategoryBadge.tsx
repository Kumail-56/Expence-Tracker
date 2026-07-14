import { DynamicIcon } from './ui/DynamicIcon';
import type { Category } from '../types';

interface CategoryBadgeProps {
  category: Category | null | undefined;
  size?: 'sm' | 'md';
}

export function CategoryBadge({ category, size = 'md' }: CategoryBadgeProps) {
  const dims = size === 'sm' ? 'w-7 h-7' : 'w-9 h-9';
  const iconSize = size === 'sm' ? 'w-3.5 h-3.5' : 'w-4 h-4';
  const color = category?.color ?? '#64748b';
  const name = category?.name ?? 'Uncategorized';
  const icon = category?.icon ?? 'Tag';

  return (
    <div className="flex items-center gap-2.5 min-w-0">
      <div
        className={`${dims} rounded-xl flex items-center justify-center shrink-0`}
        style={{ backgroundColor: `${color}1a`, color }}
      >
        <DynamicIcon name={icon} className={iconSize} />
      </div>
      <span className="text-sm font-medium truncate">{name}</span>
    </div>
  );
}
