import { useMemo } from 'react';
import {
  BookOpen,
  ChevronRight,
  Clock3,
  Layers,
  ListChecks,
  Plus,
  Target,
  TrendingUp,
} from 'lucide-react';
import { useStudy } from '../lib/store';
import { getOverallStats, getSubjectStats } from '../lib/stats';
import { getDueMeta } from '../lib/date';
import { cn, formatMinutes } from '../lib/utils';
import PageHeader from '../components/ui/PageHeader';
import Button from '../components/ui/Button';
import EmptyState from '../components/ui/EmptyState';
import { ProgressBar, Ring } from '../components/ui/Progress';
import StatCard from '../components/ui/StatCard';

export default function Subjects({ onAddTask, onNavigate, onEditTask }) {
  const { state } = useStudy();
  const { tasks, logs, blocks } = state;

  const subjects = useMemo(() => getSubjectStats(tasks, logs), [tasks, logs]);
  const stats = useMemo(() => getOverallStats(tasks, logs, blocks), [tasks, logs, blocks]);

  const avgProgress = subjects.length
    ? Math.round(subjects.reduce((sum, subject) => sum + subject.progress, 0) / subjects.length)
    : 0;
  const totalSubjectTasks = subjects.reduce((sum, subject) => sum + subject.total, 0);

  return (
    <div>
      <PageHeader
        eyebrow="Progress by subject"
        title="Subjects"
        subtitle="See where your effort is going and which subject needs attention next. Subjects appear automatically from your tasks."
        actions={
          <Button variant="primary" onClick={() => onAddTask()}>
            <Plus size={16} />
            Add task
          </Button>
        }
      />

      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        <StatCard
          icon={Layers}
          label="Subjects"
          value={subjects.length}
          sub={`${totalSubjectTasks} tasks tracked`}
          tone="violet"
        />
        <StatCard
          icon={Target}
          label="Average progress"
          value={`${avgProgress}%`}
          sub="Completion across subjects"
          tone="cyan"
        >
          <ProgressBar value={avgProgress} color="#22d3ee" className="mt-3.5" height="h-1.5" />
        </StatCard>
        <StatCard
          icon={Clock3}
          label="Total focus"
          value={formatMinutes(stats.totalFocus)}
          sub={`${formatMinutes(stats.weekFocus)} this week`}
          tone="emerald"
        />
        <StatCard
          icon={TrendingUp}
          label="Active tasks"
          value={stats.activeCount}
          sub={`${stats.dueToday} due today · ${stats.overdue} overdue`}
          tone={stats.overdue > 0 ? 'rose' : 'amber'}
        />
      </div>

      {subjects.length === 0 ? (
        <EmptyState
          icon={BookOpen}
          title="No subjects yet"
          description="Add a study task and its subject will show up here with its own progress and focus breakdown."
          action={
            <Button size="sm" variant="primary" onClick={() => onAddTask()}>
              <Plus size={14} />
              Create a task
            </Button>
          }
          className="mt-4 py-16"
        />
      ) : (
        <div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {subjects.map((subject) => {
            const due = subject.upcoming ? getDueMeta(subject.upcoming.dueDate) : null;
            return (
              <div key={subject.name} className="card card-hover flex flex-col p-5">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex min-w-0 items-center gap-3">
                    <span
                      className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-base font-bold"
                      style={{
                        backgroundColor: `${subject.color}18`,
                        color: subject.color,
                        boxShadow: `inset 0 0 0 1px ${subject.color}25`,
                      }}
                    >
                      {subject.name.charAt(0).toUpperCase()}
                    </span>
                    <div className="min-w-0">
                      <h2 className="truncate text-sm font-semibold text-white">{subject.name}</h2>
                      <p className="mt-0.5 text-[11px] text-slate-500">
                        {subject.done}/{subject.total} tasks complete
                      </p>
                    </div>
                  </div>
                  <Ring value={subject.progress} size={48} stroke={4.5} color={subject.color}>
                    <span className="text-[11px] font-bold text-white">{subject.progress}%</span>
                  </Ring>
                </div>

                <div className="mt-4">
                  <ProgressBar value={subject.progress} color={subject.color} height="h-1.5" />
                </div>

                <div className="mt-4 grid grid-cols-3 gap-2 rounded-xl border border-white/[0.05] bg-white/[0.02] p-3">
                  <div>
                    <p className="text-[9px] font-semibold uppercase tracking-wider text-slate-500">
                      Focus
                    </p>
                    <p className="mt-1 text-xs font-bold text-white">
                      {formatMinutes(subject.focus)}
                    </p>
                  </div>
                  <div>
                    <p className="text-[9px] font-semibold uppercase tracking-wider text-slate-500">
                      Active
                    </p>
                    <p className="mt-1 text-xs font-bold text-white">{subject.active}</p>
                  </div>
                  <div>
                    <p className="text-[9px] font-semibold uppercase tracking-wider text-slate-500">
                      Overdue
                    </p>
                    <p
                      className={cn(
                        'mt-1 text-xs font-bold',
                        subject.overdue > 0 ? 'text-rose-300' : 'text-white'
                      )}
                    >
                      {subject.overdue}
                    </p>
                  </div>
                </div>

                <div className="mt-auto pt-4">
                  {subject.upcoming ? (
                    <button
                      type="button"
                      onClick={() => onEditTask(subject.upcoming)}
                      className="group flex w-full items-center justify-between gap-2 rounded-xl border border-white/[0.06] bg-white/[0.02] px-3 py-2.5 text-left transition hover:border-white/[0.14] hover:bg-white/[0.04]"
                    >
                      <div className="min-w-0">
                        <p className="text-[9px] font-semibold uppercase tracking-wider text-slate-500">
                          Next up
                        </p>
                        <p className="mt-0.5 truncate text-[11.5px] font-medium text-slate-200">
                          {subject.upcoming.title}
                        </p>
                      </div>
                      <span
                        className={cn(
                          'shrink-0 text-[10px] font-medium',
                          due?.overdue
                            ? 'text-rose-300'
                            : due?.dueToday
                              ? 'text-amber-300'
                              : 'text-slate-500'
                        )}
                      >
                        {due?.label}
                      </span>
                    </button>
                  ) : (
                    <div className="flex w-full items-center justify-between gap-2 rounded-xl border border-emerald-400/10 bg-emerald-500/[0.05] px-3 py-2.5">
                      <p className="text-[11px] font-medium text-emerald-300">
                        All caught up in this subject
                      </p>
                      <Target size={13} className="text-emerald-400" />
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      <div className="mt-4 flex flex-col items-start justify-between gap-3 rounded-2xl border border-white/[0.06] bg-white/[0.02] px-4 py-3.5 sm:flex-row sm:items-center">
        <p className="flex items-center gap-2 text-[11px] leading-relaxed text-slate-500">
          <ListChecks size={14} className="shrink-0 text-violet-300" />
          Subject progress is calculated from completed tasks. Focus minutes come from every task
          you finish.
        </p>
        <Button size="sm" variant="ghost" onClick={() => onNavigate('analytics')}>
          View analytics
          <ChevronRight size={13} />
        </Button>
      </div>
    </div>
  );
}
