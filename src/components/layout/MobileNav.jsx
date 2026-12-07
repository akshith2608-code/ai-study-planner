import { NAV_ITEMS } from './Sidebar';
import { cn } from '../../lib/utils';

export default function MobileNav({ active, onNavigate }) {
  return (
    <nav
      className="fixed inset-x-0 bottom-0 z-40 border-t border-white/[0.08] bg-[#080b15]/92 pb-[env(safe-area-inset-bottom)] backdrop-blur-2xl lg:hidden"
      aria-label="Mobile navigation"
    >
      <div className="mx-auto flex max-w-md items-stretch justify-between px-2 py-1.5">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = active === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onNavigate(item.id)}
              aria-current={isActive ? 'page' : undefined}
              className={cn(
                'flex flex-1 flex-col items-center gap-1 rounded-xl px-1 py-2 text-[10px] font-semibold transition',
                isActive ? 'text-violet-300' : 'text-slate-500 hover:text-slate-300'
              )}
            >
              <span
                className={cn(
                  'flex h-7 w-9 items-center justify-center rounded-lg transition',
                  isActive ? 'bg-violet-500/15' : 'bg-transparent'
                )}
              >
                <Icon size={17} />
              </span>
              {item.label}
            </button>
          );
        })}
      </div>
    </nav>
  );
}
