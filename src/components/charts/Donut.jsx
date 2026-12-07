export default function Donut({
  segments = [],
  size = 168,
  thickness = 16,
  centerLabel,
  centerValue,
}) {
  const total = segments.reduce((sum, segment) => sum + segment.value, 0);
  const radius = (size - thickness) / 2;
  const circumference = 2 * Math.PI * radius;
  let offset = 0;

  return (
    <div className="relative shrink-0" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90" role="img" aria-label="Focus distribution">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="rgba(255,255,255,0.06)"
          strokeWidth={thickness}
        />
        {total > 0 &&
          segments.map((segment, index) => {
            const length = (segment.value / total) * circumference;
            const dash = Math.max(0, length - 3);
            const element = (
              <circle
                key={segment.label || index}
                cx={size / 2}
                cy={size / 2}
                r={radius}
                fill="none"
                stroke={segment.color}
                strokeWidth={thickness}
                strokeLinecap="round"
                strokeDasharray={`${dash} ${circumference - dash}`}
                strokeDashoffset={-offset}
              />
            );
            offset += length;
            return element;
          })}
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        {centerLabel && (
          <span className="text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-500">
            {centerLabel}
          </span>
        )}
        <span className="mt-0.5 text-2xl font-bold tracking-tight text-white">{centerValue}</span>
      </div>
    </div>
  );
}
