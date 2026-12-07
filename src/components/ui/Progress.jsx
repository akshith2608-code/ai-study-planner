import { cn } from '../../lib/utils';
import { clamp } from '../../lib/utils';

export function ProgressBar({ value = 0, color = '#8b5cf6', className, height = 'h-2' }) {
  const safe = clamp(Number(value) || 0);
  return (
    <div className={cn('w-full overflow-hidden rounded-full bg-white/[0.07]', height, className)}>
      <div
        className="h-full rounded-full transition-[width] duration-700 ease-out"
        style={{
          width: `${safe}%`,
          background: `linear-gradient(90deg, ${color}99, ${color})`,
          boxShadow: safe > 0 ? `0 0 12px ${color}55` : 'none',
        }}
      />
    </div>
  );
}

export function Ring({
  value = 0,
  size = 72,
  stroke = 7,
  color = '#8b5cf6',
  track = 'rgba(255,255,255,0.08)',
  children,
  className,
}) {
  const safe = clamp(Number(value) || 0);
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const dash = (safe / 100) * circumference;

  return (
    <div
      className={cn('relative inline-flex items-center justify-center', className)}
      style={{ width: size, height: size }}
      role="img"
      aria-label={`${safe}% complete`}
    >
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={track}
          strokeWidth={stroke}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={`${dash} ${circumference - dash}`}
          style={{ transition: 'stroke-dasharray 700ms ease' }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">{children}</div>
    </div>
  );
}
