import { GraduationCap, Plus, RotateCcw } from 'lucide-react';
import Button from '../ui/Button';

export default function MobileTopbar({ onAddTask, onReset }) {
  return (
    <header className="sticky top-0 z-30 border-b border-white/[0.06] bg-[#05070f]/85 backdrop-blur-xl lg:hidden">
      <div className="flex items-center justify-between gap-3 px-4 py-3">
        <div className="flex items-center gap-2.5">
          <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-violet-500 via-fuchsia-500 to-cyan-400">
            <GraduationCap size={16} className="text-white" />
          </span>
          <div>
            <p className="text-sm font-bold leading-none tracking-tight text-white">
              StudyFlow <span className="text-violet-300">AI</span>
            </p>
            <p className="mt-0.5 text-[10px] text-slate-500">Smart study planner</p>
          </div>
        </div>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={onReset}
            aria-label="Reset demo data"
            className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 transition hover:bg-white/[0.06] hover:text-slate-200"
          >
            <RotateCcw size={14} />
          </button>
          <Button size="sm" variant="primary" onClick={onAddTask}>
            <Plus size={14} />
            New task
          </Button>
        </div>
      </div>
    </header>
  );
}
