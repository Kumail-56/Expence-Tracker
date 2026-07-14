interface ProgressBarProps {
  value: number;
  max: number;
  color?: string;
  className?: string;
  height?: string;
}

export function ProgressBar({
  value,
  max,
  color = '#10b981',
  className = '',
  height = 'h-2',
}: ProgressBarProps) {
  const pct = max > 0 ? Math.min(100, (value / max) * 100) : 0;
  return (
    <div className={`w-full bg-slate-200 dark:bg-surface-border rounded-full overflow-hidden ${height} ${className}`}>
      <div
        className="h-full rounded-full transition-all duration-500 ease-out"
        style={{ width: `${pct}%`, backgroundColor: color }}
      />
    </div>
  );
}
