import { cn } from '../../lib/utils';

const TONES = {
  violet: 'bg-violet-500/15 text-violet-300 ring-violet-400/20',
  cyan: 'bg-cyan-500/15 text-cyan-300 ring-cyan-400/20',
  emerald: 'bg-emerald-500/15 text-emerald-300 ring-emerald-400/20',
  amber: 'bg-amber-500/15 text-amber-300 ring-amber-400/20',
  rose: 'bg-rose-500/15 text-rose-300 ring-rose-400/20',
};

export default function StatCard({ icon: Icon, label, value, sub, tone = 'violet', children, className }) {
  return (
    <div className={cn('card card-hover relative overflow-hidden p-5', className)}>
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-400">
            {label}
          </p>
          <p className="mt-2 text-2xl font-bold tracking-tight text-white">{value}</p>
        </div>
        {Icon && (
          <span
            className={cn(
              'flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ring-1 ring-inset',
              TONES[tone] || TONES.violet
            )}
          >
            <Icon size={18} />
          </span>
        )}
      </div>
      {sub && <p className="mt-2 text-xs leading-relaxed text-slate-400">{sub}</p>}
      {children}
    </div>
  );
}
