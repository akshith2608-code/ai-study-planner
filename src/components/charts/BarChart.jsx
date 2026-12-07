import { cn, formatMinutes } from '../../lib/utils';

export default function BarChart({ data, height = 168, highlightIndex, className }) {
  const max = Math.max(...data.map((item) => item.value), 1);
  const activeIndex = highlightIndex ?? data.length - 1;

  return (
    <div className={cn('w-full', className)}>
      <div className="relative flex items-end gap-2 sm:gap-3" style={{ height }}>
        {data.map((item, index) => {
          const heightPct = Math.max(item.value > 0 ? 6 : 2, Math.round((item.value / max) * 100));
          const isActive = index === activeIndex;
          return (
            <div
              key={`${item.label}-${index}`}
              className="group relative flex h-full flex-1 items-end justify-center"
            >
              <div
                className={cn(
                  'relative w-full max-w-10 rounded-t-lg transition-all duration-500 ease-out',
                  item.value === 0
                    ? 'bg-white/[0.04]'
                    : isActive
                      ? 'bg-gradient-to-t from-violet-600 via-violet-400 to-cyan-300 shadow-[0_0_28px_rgba(139,92,246,0.4)]'
                      : 'bg-gradient-to-t from-violet-600/70 to-violet-400/80 opacity-60 group-hover:opacity-100'
                )}
                style={{ height: `${heightPct}%` }}
              >
                <span className="pointer-events-none absolute -top-7 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-md border border-white/10 bg-[#0d1322] px-1.5 py-0.5 text-[10px] font-medium text-slate-200 opacity-0 shadow-lg transition group-hover:opacity-100">
                  {formatMinutes(item.value)}
                </span>
              </div>
            </div>
          );
        })}
      </div>
      <div className="mt-2.5 flex gap-2 border-t border-white/[0.06] pt-2.5 sm:gap-3">
        {data.map((item, index) => (
          <div
            key={`${item.label}-label-${index}`}
            className={cn(
              'flex-1 text-center text-[10px] font-semibold uppercase tracking-wide',
              index === activeIndex ? 'text-violet-300' : 'text-slate-500'
            )}
          >
            {item.label}
          </div>
        ))}
      </div>
    </div>
  );
}
