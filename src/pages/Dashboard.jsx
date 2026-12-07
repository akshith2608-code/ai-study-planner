import { useMemo } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  CalendarClock,
  CalendarDays,
  ChevronRight,
  CircleCheck,
  Flame,
  Plus,
  Sparkles,
  Target,
  Timer,
  TrendingDown,
  TrendingUp,
  Wand2,
} from 'lucide-react';
import { useStudy } from '../lib/store';
import { useToast } from '../components/ui/Toast';
import { getOverallStats, focusByDay, getPriorityBreakdown, getSubjectStats, sortTasks } from '../lib/stats';
import { blockDuration, formatDateLong, formatTime, getDueMeta, mondayIndex } from '../lib/date';
import { getSubjectColor, PRIORITY_MAP } from '../lib/constants';
import { cn, formatMinutes } from '../lib/utils';
import StatCard from '../components/ui/StatCard';
import Button from '../components/ui/Button';
import { ProgressBar, Ring } from '../components/ui/Progress';
import BarChart from '../components/charts/BarChart';
import EmptyState from '../components/ui/EmptyState';

function greeting() {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 18) return 'Good afternoon';
  return 'Good evening';
}

function CardHeader({ title, subtitle, action }) {
  return (
    <div className="flex items-start justify-between gap-3 px-5 pt-5">
      <div>
        <h2 className="section-title">{title}</h2>
        {subtitle && <p className="mt-0.5 text-[11px] text-slate-500">{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}

export default function Dashboard({ onAddTask, onEditTask, onNavigate, onAutoPlan }) {
  const { state, toggleTask } = useStudy();
  const toast = useToast();
  const { tasks, logs, blocks } = state;

  const stats = useMemo(() => getOverallStats(tasks, logs, blocks), [tasks, logs, blocks]);
  const subjects = useMemo(() => getSubjectStats(tasks, logs), [tasks, logs]);
  const priorities = useMemo(() => getPriorityBreakdown(tasks), [tasks]);
  const week = useMemo(() => focusByDay(logs, 7), [logs]);
  const queue = useMemo(
    () => sortTasks(tasks.filter((task) => !task.completed), 'due').slice(0, 4),
    [tasks]
  );

  const todayIdx = mondayIndex();
  const todayBlocks = useMemo(
    () =>
      blocks
        .filter((block) => block.day === todayIdx)
        .sort((a, b) => a.start.localeCompare(b.start)),
    [blocks, todayIdx]
  );

  const delta = stats.focusDelta;
  const summary =
    stats.overdue > 0
      ? `${stats.overdue} task${stats.overdue === 1 ? ' is' : 's are'} overdue and ${stats.dueToday} due today. A quick replan will get you back on track.`
      : stats.dueToday > 0
        ? `${stats.dueToday} task${stats.dueToday === 1 ? '' : 's'} due today. You've logged ${formatMinutes(stats.todayFocus)} of focus so far.`
        : `Your plan is under control. You've logged ${formatMinutes(stats.todayFocus)} of focus today — keep the streak going.`;

  const handleToggle = (task) => {
    toggleTask(task.id);
    toast(task.completed ? 'Task moved back to active.' : 'Task completed — focus time logged.', {
      tone: task.completed ? 'info' : 'success',
    });
  };

  return (
    <div className="flex flex-col gap-4 sm:gap-5">
      {/* Hero */}
      <section className="animate-rise relative overflow-hidden rounded-3xl border border-white/[0.09] bg-gradient-to-br from-violet-600/25 via-[#0b101d] to-cyan-500/10 p-5 sm:p-8">
        <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-violet-500/25 blur-[90px]" />
        <div className="pointer-events-none absolute -bottom-32 left-1/3 h-64 w-64 rounded-full bg-cyan-400/10 blur-[90px]" />
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.035]"
          style={{
            backgroundImage:
              'radial-gradient(circle at 1px 1px, white 1px, transparent 0)',
            backgroundSize: '24px 24px',
          }}
        />

        <div className="relative flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-violet-400/20 bg-violet-500/10 px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.16em] text-violet-200">
              <Sparkles size={11} />
              {formatDateLong()}
            </span>
            <h1 className="mt-4 text-2xl font-extrabold leading-[1.15] tracking-tight text-white sm:text-4xl">
              {greeting()},{' '}
              <span className="bg-gradient-to-r from-violet-300 via-fuchsia-200 to-cyan-200 bg-clip-text text-transparent">
                scholar.
              </span>
            </h1>
            <p className="mt-3 max-w-xl text-[13px] leading-relaxed text-slate-300/90 sm:text-sm">
              {summary}
            </p>
            <div className="mt-5 flex flex-wrap items-center gap-2">
              <Button variant="primary" onClick={() => onAddTask()}>
                <Plus size={16} />
                Add task
              </Button>
              <Button variant="secondary" onClick={onAutoPlan}>
                <Wand2 size={16} className="text-violet-300" />
                Auto-plan my week
              </Button>
            </div>
          </div>

          <div className="flex items-center gap-5 self-start rounded-2xl border border-white/[0.08] bg-white/[0.03] p-4 backdrop-blur-md lg:self-center">
            <Ring value={stats.completionRate} size={92} stroke={8} color="#a78bfa">
              <span className="text-lg font-bold text-white">{stats.completionRate}%</span>
              <span className="text-[9px] uppercase tracking-wider text-slate-500">done</span>
            </Ring>
            <div className="space-y-2.5 pr-1">
              <div>
                <p className="text-[10px] uppercase tracking-wider text-slate-500">Focus today</p>
                <p className="text-sm font-bold text-white">{formatMinutes(stats.todayFocus)}</p>
              </div>
              <div>
                <p className="text-[10px] uppercase tracking-wider text-slate-500">Current streak</p>
                <p className="text-sm font-bold text-white">
                  {stats.streak} day{stats.streak === 1 ? '' : 's'}
                </p>
              </div>
              <div>
                <p className="text-[10px] uppercase tracking-wider text-slate-500">Active tasks</p>
                <p className="text-sm font-bold text-white">{stats.activeCount}</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        <StatCard
          icon={Timer}
          label="Focus today"
          value={formatMinutes(stats.todayFocus)}
          sub={`Yesterday: ${formatMinutes(stats.yesterdayFocus)}`}
          tone="violet"
        >
          <div className="mt-3 flex items-center gap-1.5 text-[10px] font-medium">
            <span className="h-1 w-1 rounded-full bg-violet-400" />
            <span className="text-slate-500">Study time logged automatically</span>
          </div>
        </StatCard>

        <StatCard
          icon={CircleCheck}
          label="Completed"
          value={`${stats.completedCount}/${stats.totalTasks}`}
          sub={`${stats.completionRate}% of all tasks finished`}
          tone="emerald"
        >
          <ProgressBar value={stats.completionRate} color="#34d399" className="mt-3.5" height="h-1.5" />
        </StatCard>

        <StatCard
          icon={CalendarClock}
          label="Due today"
          value={stats.dueToday}
          sub={
            stats.overdue > 0
              ? `${stats.overdue} overdue · ${stats.upcoming} due this week`
              : `${stats.upcoming} more due this week`
          }
          tone={stats.overdue > 0 ? 'rose' : 'amber'}
        />

        <StatCard
          icon={Flame}
          label="Focus streak"
          value={`${stats.streak} ${stats.streak === 1 ? 'day' : 'days'}`}
          sub={
            stats.bestDay.minutes > 0
              ? `Best recent day: ${stats.bestDay.label} · ${formatMinutes(stats.bestDay.minutes)}`
              : 'Log a session to start a streak'
          }
          tone="amber"
        />
      </section>

      {/* Schedule + queue */}
      <section className="grid gap-4 xl:grid-cols-3">
        <div className="card xl:col-span-2">
          <CardHeader
            title="Today's timetable"
            subtitle={`${todayBlocks.length} session${todayBlocks.length === 1 ? '' : 's'} · ${formatMinutes(stats.scheduledToday)} scheduled`}
            action={
              <Button size="sm" variant="ghost" onClick={() => onNavigate('timetable')}>
                Full week
                <ArrowUpRight size={13} />
              </Button>
            }
          />
          <div className="p-4 sm:p-5">
            {todayBlocks.length === 0 ? (
              <EmptyState
                icon={CalendarDays}
                title="Nothing scheduled today"
                description="Protect a couple of focused hours — even one block makes a difference."
                action={
                  <Button size="sm" variant="soft" onClick={onAutoPlan}>
                    <Wand2 size={13} />
                    Auto-plan week
                  </Button>
                }
                className="border-0 bg-transparent py-7"
              />
            ) : (
              <div className="flex flex-col gap-2">
                {todayBlocks.map((block) => {
                  const color = getSubjectColor(block.subject);
                  return (
                    <div
                      key={block.id}
                      className="flex items-center gap-3 rounded-xl border border-white/[0.05] bg-white/[0.02] p-2.5 transition hover:border-white/[0.12] hover:bg-white/[0.04] sm:p-3"
                    >
                      <div className="w-16 shrink-0 text-right sm:w-20">
                        <p className="whitespace-nowrap text-[10.5px] font-bold text-slate-200">
                          {formatTime(block.start)}
                        </p>
                        <p className="text-[9px] text-slate-500">
                          {formatMinutes(blockDuration(block))}
                        </p>
                      </div>
                      <span
                        className="h-8 w-[3px] shrink-0 rounded-full"
                        style={{ backgroundColor: color }}
                      />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-xs font-semibold text-slate-200">
                          {block.title}
                        </p>
                        <p className="mt-0.5 flex items-center gap-1.5 text-[10px] text-slate-500">
                          <span
                            className="h-1 w-1 rounded-full"
                            style={{ backgroundColor: color }}
                          />
                          {block.subject}
                        </p>
                      </div>
                      <span className="hidden rounded-md bg-white/[0.04] px-1.5 py-0.5 text-[9px] font-semibold uppercase tracking-wide text-slate-400 sm:block">
                        {block.type}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        <div className="card flex flex-col">
          <CardHeader
            title="Up next"
            subtitle="Ranked by due date & priority"
            action={
              <Button size="sm" variant="ghost" onClick={() => onNavigate('tasks')}>
                All
                <ChevronRight size={13} />
              </Button>
            }
          />
          <div className="flex flex-1 flex-col p-3 sm:p-4">
            {queue.length === 0 ? (
              <div className="flex flex-1 flex-col items-center justify-center py-8 text-center">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-300">
                  <Target size={18} />
                </span>
                <p className="mt-3 text-xs font-semibold text-white">Everything's done</p>
                <p className="mt-1 text-[11px] text-slate-500">
                  Add a new task to keep the momentum.
                </p>
              </div>
            ) : (
              <div className="flex flex-1 flex-col gap-0.5">
                {queue.map((task) => {
                  const due = getDueMeta(task.dueDate);
                  const color = getSubjectColor(task.subject);
                  const priority = PRIORITY_MAP[task.priority] || PRIORITY_MAP.medium;
                  return (
                    <div
                      key={task.id}
                      className="group flex items-start gap-2.5 rounded-xl px-2 py-2.5 transition hover:bg-white/[0.03]"
                    >
                      <button
                        type="button"
                        onClick={() => handleToggle(task)}
                        aria-label={`Complete ${task.title}`}
                        className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded border border-white/20 text-transparent transition hover:border-violet-400/70 hover:bg-violet-500/10"
                      />
                      <button
                        type="button"
                        onClick={() => onEditTask(task)}
                        className="min-w-0 flex-1 text-left"
                      >
                        <p className="truncate text-xs font-medium leading-snug text-slate-200 group-hover:text-white">
                          {task.title}
                        </p>
                        <div className="mt-1 flex flex-wrap items-center gap-2 text-[10px]">
                          <span className="inline-flex items-center gap-1 text-slate-500">
                            <span
                              className="h-1 w-1 rounded-full"
                              style={{ backgroundColor: color }}
                            />
                            {task.subject}
                          </span>
                          <span
                            className={cn(
                              due.overdue ? 'text-rose-300' : due.dueToday ? 'text-amber-300' : 'text-slate-500'
                            )}
                          >
                            {due.label}
                          </span>
                          <span
                            className="rounded px-1 py-px font-semibold"
                            style={{ color: priority.color, backgroundColor: `${priority.color}12` }}
                          >
                            {priority.label}
                          </span>
                        </div>
                      </button>
                      <ChevronRight
                        size={13}
                        className="mt-1 shrink-0 text-slate-600 transition group-hover:text-slate-400"
                      />
                    </div>
                  );
                })}
              </div>
            )}
            <Button
              size="sm"
              variant="ghost"
              className="mt-2 w-full border border-dashed border-white/10"
              onClick={() => onAddTask()}
            >
              <Plus size={13} />
              Add another task
            </Button>
          </div>
        </div>
      </section>

      {/* Analytics preview */}
      <section className="grid gap-4 xl:grid-cols-3">
        <div className="card xl:col-span-2">
          <CardHeader
            title="Focus this week"
            subtitle="Minutes of deep work over the last 7 days"
            action={
              <div className="flex items-center gap-2">
                <span
                  className={cn(
                    'inline-flex items-center gap-1 rounded-lg px-1.5 py-1 text-[10px] font-bold',
                    delta >= 0
                      ? 'bg-emerald-500/10 text-emerald-300'
                      : 'bg-rose-500/10 text-rose-300'
                  )}
                >
                  {delta >= 0 ? <TrendingUp size={11} /> : <TrendingDown size={11} />}
                  {delta >= 0 ? '+' : ''}
                  {formatMinutes(Math.abs(delta))}
                </span>
                <Button size="sm" variant="ghost" onClick={() => onNavigate('analytics')}>
                  Analytics
                  <ArrowRight size={12} />
                </Button>
              </div>
            }
          />
          <div className="px-4 pb-4 pt-5 sm:px-5 sm:pb-5">
            <div className="mb-3 flex items-end justify-between gap-3">
              <div>
                <p className="text-2xl font-bold tracking-tight text-white">
                  {formatMinutes(stats.weekFocus)}
                </p>
                <p className="text-[11px] text-slate-500">
                  ≈ {formatMinutes(stats.avgDailyFocus)} per day
                </p>
              </div>
              <div className="flex items-center gap-2 text-[10px] text-slate-500">
                <span className="flex items-center gap-1">
                  <span className="h-1.5 w-1.5 rounded-full bg-violet-400" /> Focus
                </span>
                <span className="flex items-center gap-1">
                  <span className="h-1.5 w-1.5 rounded-full bg-white/20" /> No data
                </span>
              </div>
            </div>
            <BarChart
              id="dashboard"
              data={week.map((day) => ({ label: day.label, value: day.minutes }))}
              height={150}
            />
          </div>
        </div>

        <div className="card">
          <CardHeader
            title="Subject mastery"
            subtitle="Task completion by subject"
            action={
              <Button
                size="icon-sm"
                variant="ghost"
                onClick={() => onNavigate('subjects')}
                aria-label="View all subjects"
              >
                <ArrowUpRight size={15} />
              </Button>
            }
          />
          <div className="flex flex-col gap-4 p-4 sm:p-5">
            {subjects.length === 0 ? (
              <EmptyState
                icon={BookOpen}
                title="No subjects yet"
                description="Subjects are created automatically when you add tasks."
                className="border-0 bg-transparent py-6"
              />
            ) : (
              subjects.slice(0, 4).map((subject) => (
                <div key={subject.name}>
                  <div className="mb-1.5 flex items-center justify-between gap-2">
                    <span className="flex min-w-0 items-center gap-1.5 text-[11.5px] font-medium text-slate-200">
                      <span
                        className="h-1.5 w-1.5 shrink-0 rounded-full"
                        style={{ backgroundColor: subject.color }}
                      />
                      <span className="truncate">{subject.name}</span>
                    </span>
                    <span className="shrink-0 text-[10px] font-semibold text-slate-400">
                      {subject.progress}%
                    </span>
                  </div>
                  <ProgressBar value={subject.progress} color={subject.color} height="h-1.5" />
                  <p className="mt-1 text-[10px] text-slate-500">
                    {subject.done}/{subject.total} tasks · {formatMinutes(subject.focus)} focus
                  </p>
                </div>
              ))
            )}
            {priorities.high > 0 && (
              <div className="mt-auto rounded-xl border border-amber-400/15 bg-amber-500/[0.06] px-3 py-2.5">
                <p className="flex items-center gap-1.5 text-[11px] font-semibold text-amber-200">
                  <Flame size={12} />
                  {priorities.high} high-priority task{priorities.high === 1 ? '' : 's'} active
                </p>
                <p className="mt-0.5 text-[10px] leading-relaxed text-amber-200/60">
                  Schedule these first — the AI planner already prioritises them.
                </p>
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
