import {
  BarChart3,
  BookOpen,
  CalendarDays,
  GraduationCap,
  LayoutDashboard,
  ListChecks,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Wand2,
} from 'lucide-react';
import { cn } from '../../lib/utils';
import Button from '../ui/Button';

export const NAV_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'tasks', label: 'Tasks', icon: ListChecks },
  { id: 'timetable', label: 'Timetable', icon: CalendarDays },
  { id: 'subjects', label: 'Subjects', icon: BookOpen },
  { id: 'analytics', label: 'Analytics', icon: BarChart3 },
];

function Brand() {
  return (
    <div className="flex items-center gap-3">
      <span className="relative flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-500 via-fuchsia-500 to-cyan-400 shadow-[0_10px_30px_-10px_rgba(139,92,246,0.8)]">
        <GraduationCap size={20} className="text-white" strokeWidth={2.2} />
      </span>
      <div>
        <div className="flex items-center gap-1.5">
          <span className="text-[15px] font-bold tracking-tight text-white">StudyFlow</span>
          <span className="rounded-md bg-violet-500/20 px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wider text-violet-200">
            AI
          </span>
        </div>
        <p className="text-[10px] font-medium tracking-wide text-slate-500">Smart study planner</p>
      </div>
    </div>
  );
}

export default function Sidebar({ active, onNavigate, onAutoPlan, onReset }) {
  return (
    <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 flex-col border-r border-white/[0.06] bg-[#070a13]/85 backdrop-blur-2xl lg:flex">
      <div className="px-6 pb-6 pt-7">
        <Brand />
      </div>

      <div className="flex-1 overflow-y-auto px-3">
        <p className="px-3 pb-2 text-[10px] font-bold uppercase tracking-[0.2em] text-slate-600">
          Workspace
        </p>
        <nav className="flex flex-col gap-1" aria-label="Main navigation">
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
                  'group relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all duration-200',
                  isActive
                    ? 'bg-gradient-to-r from-violet-500/18 to-transparent text-white'
                    : 'text-slate-400 hover:bg-white/[0.04] hover:text-slate-100'
                )}
              >
                {isActive && (
                  <span className="absolute left-0 top-1/2 h-5 w-[3px] -translate-y-1/2 rounded-full bg-gradient-to-b from-violet-400 to-fuchsia-400" />
                )}
                <span
                  className={cn(
                    'flex h-8 w-8 items-center justify-center rounded-lg transition',
                    isActive
                      ? 'bg-violet-500/20 text-violet-200'
                      : 'bg-white/[0.03] text-slate-500 group-hover:text-slate-300'
                  )}
                >
                  <Icon size={16} />
                </span>
                {item.label}
              </button>
            );
          })}
        </nav>

        <div className="mt-6 rounded-2xl border border-violet-400/15 bg-gradient-to-br from-violet-500/15 via-fuchsia-500/[0.06] to-transparent p-4">
          <div className="flex items-center gap-2">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-violet-500/20 text-violet-200">
              <Sparkles size={14} />
            </span>
            <p className="text-[13px] font-semibold text-white">Smart planning</p>
          </div>
          <p className="mt-2 text-[11px] leading-relaxed text-slate-400">
            Let StudyFlow turn your task list into a balanced study week in one click.
          </p>
          <Button
            size="sm"
            variant="soft"
            className="mt-3 w-full"
            onClick={onAutoPlan}
          >
            <Wand2 size={13} />
            Auto-plan week
          </Button>
        </div>
      </div>

      <div className="border-t border-white/[0.06] px-4 py-4">
        <div className="flex items-center gap-2 rounded-xl bg-white/[0.025] px-3 py-2.5">
          <ShieldCheck size={14} className="shrink-0 text-emerald-400/80" />
          <p className="text-[10px] leading-snug text-slate-500">
            Saved privately in your browser
          </p>
        </div>
        <button
          type="button"
          onClick={onReset}
          className="mt-2 flex w-full items-center gap-2 rounded-xl px-3 py-2 text-[11px] font-medium text-slate-500 transition hover:bg-white/[0.04] hover:text-slate-300"
        >
          <RotateCcw size={13} />
          Reset demo data
        </button>
      </div>
    </aside>
  );
}
