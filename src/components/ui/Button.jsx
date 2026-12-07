import { cn } from '../../lib/utils';

const variants = {
  primary:
    'bg-gradient-to-r from-violet-500 to-fuchsia-500 text-white shadow-[0_12px_30px_-14px_rgba(139,92,246,0.9)] hover:brightness-110',
  secondary:
    'border border-white/10 bg-white/[0.045] text-slate-200 hover:border-white/20 hover:bg-white/[0.08]',
  ghost: 'text-slate-400 hover:bg-white/[0.06] hover:text-white',
  soft: 'border border-violet-400/20 bg-violet-500/12 text-violet-200 hover:bg-violet-500/20',
  danger:
    'border border-rose-500/20 bg-rose-500/10 text-rose-300 hover:bg-rose-500/20 hover:text-rose-200',
};

const sizes = {
  sm: 'h-8 gap-1.5 rounded-lg px-3 text-xs',
  md: 'h-10 gap-2 rounded-xl px-4 text-sm',
  lg: 'h-11 gap-2 rounded-xl px-5 text-sm',
  icon: 'h-9 w-9 rounded-lg',
  'icon-sm': 'h-8 w-8 rounded-lg',
};

export default function Button({
  variant = 'secondary',
  size = 'md',
  type = 'button',
  className,
  children,
  ...props
}) {
  return (
    <button
      type={type}
      className={cn(
        'inline-flex shrink-0 items-center justify-center font-semibold transition-all duration-200',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400/60 focus-visible:ring-offset-2 focus-visible:ring-offset-[#05070f]',
        'active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50 disabled:active:scale-100',
        variants[variant],
        sizes[size],
        className
      )}
      {...props}
    >
      {children}
    </button>
  );
}
