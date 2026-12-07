import { useMemo } from 'react';
import {
  ArrowUpRight,
  Brain,
  CalendarDays,
  CircleCheck,
  Clock3,
  Flame,
  Lightbulb,
  Sparkles,
  Target,
  TrendingDown,
  TrendingUp,
  TriangleAlert,
} from 'lucide-react';
import { useStudy } from '../lib/store';
import {
  buildHeatmap,
  buildInsights,
  focusByDay,
  getOverallStats,
  getPriorityBreakdown,
  getSubjectStats,
} from '../lib/stats';
import { formatDateShort, mondayIndex, DAY_SHORT } from '../lib/date';
import { BLOCK_TYPE_MAP, PRIORITIES, priorityRank } from '../lib/constants';
import { cn, formatMinutes, percent } from '../lib/utils';
import PageHeader from '../components/ui/PageHeader';
import Button from '../components/ui/Button';
import StatCard from '../components/ui/StatCard';
import BarChart from '../components/charts/BarChart';
import Donut from '../components/charts/Donut';
import { ProgressBar } from '../components/ui/Progress';
import EmptyState from '../components/ui/EmptyState';

const INSIGHT_STYLES = {
  violet: { icon: Sparkles, classes: 'bg-violet-500/12 text-violet-300' },
  cyan: { icon: Brain, classes: 'bg-cyan-500/12 text-cyan-300' },
  emerald: { icon: CircleCheck, classes: 'bg-emerald-500/12 text-emerald-300' },
  amber: { icon: Target, classes: 'bg-amber-500/12 text-amber-300' },
  rose: { icon: TriangleAlert, classes: 'bg-rose-500/12 text-rose-300' },
};

function PanelHeader({ title, subtitle, action }) {
  return (
    <div className="mb-4 flex items-start justify-between gap-3">
      <div>
        <h2 className="section-title">{title}</h2>
        {subtitle && <p className="mt-0.5 text-[11px] text-slate-500">{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}

export default function Analytics({ onNavigate, onAutoPlan }) {
  const { state } = useStudy();
  const { tasks, logs, blocks } = state;

  const stats = useMemo(() => getOverallStats(tasks, logs, blocks), [tasks, logs, blocks]);
  const subjects = useMemo(() => getSubjectStats(tasks, logs), [tasks, logs]);
  const week = useMemo(() => focusByDay(logs, 7), [logs]);
  const insights = useMemo(() => buildInsights(tasks, logs, stats), [tasks, logs, stats]);
  const heatmap = useMemo(() => buildHeatmap(logs, 6), [logs]);
  const priorities = useMemo(() => getPriorityBreakdown(tasks), [tasks]);
  const activeTotal = tasks.filter((task) => !task.completed).length;

  const subjectData = subjects.filter((subject) => subject.focus > 0);
  const focusTotal = subjectData.reduce((sum, subject) => sum + subject.focus, 0);
  const donutSegments = [
    { label: 'Completed', value: stats.completedCount, color: '#34d399' },
    { label: 'Active', value: stats.activeCount, color: 'rgba(148,163,184,0.28)' },
  ];

  const activeDays = heatmap.days.filter((day) => day.minutes > 0).length;
  const eligibleDays = heatmap.days.filter((day) => !day.future).length;
  const heatmapTotal = heatmap.days.reduce((sum, day) => sum + day.minutes, 0);
  const heatmapBest = heatmap.days.reduce(
    (best, day) => (day.minutes > best.minutes ? day : best),
    { minutes: 0, date: null }
  );
  const todayIdx = mondayIndex();

  return (
    <div>
      <PageHeader
        eyebrow="Study analytics"
        title="Your learning, quantified"
        subtitle="Focus minutes, completion patterns and subject balance — all calculated from your real sessions."
        actions={
          <>
            <span className="hidden items-center gap-1.5 rounded-lg border border-white/[0.08] bg-white/[0.03] px-3 py-2 text-[11px] font-medium text-slate-400 sm:flex">
              <CalendarDays size={13} className="text-violet-300" />
              Last 7 days
            </span>
            <Button variant="secondary" onClick={onAutoPlan}>
              <Sparkles size={15} className="text-violet-300" />
              Improve my plan
            </Button>
          </>
        }
      />

      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        <StatCard
          icon={Clock3}
          label="Total focus"
          value={formatMinutes(stats.totalFocus)}
          sub={`${formatMinutes(stats.weekFocus)} in the last 7 days`}
          tone="violet"
        >
          <div className="mt-3 flex items-center gap-1.5 text-[10px] font-semibold">
            <span
              className={cn(
                'inline-flex items-center gap-1 rounded px-1 py-0.5',
                stats.focusDelta >= 0
                  ? 'bg-emerald-500/10 text-emerald-300'
                  : 'bg-rose-500/10 text-rose-300'
              )}
            >
              {stats.focusDelta >= 0 ? <TrendingUp size={10} /> : <TrendingDown size={10} />}
              {stats.focusDelta >= 0 ? '+' : ''}
              {formatMinutes(Math.abs(stats.focusDelta))}
            </span>
            <span className="text-slate-500">vs previous week</span>
          </div>
        </StatCard>

        <StatCard
          icon={CircleCheck}
          label="Completion rate"
          value={`${stats.completionRate}%`}
          sub={`${stats.completedCount} of ${stats.totalTasks} tasks complete`}
          tone="emerald"
        >
          <ProgressBar
            value={stats.completionRate}
            color="#34d399"
            className="mt-3.5"
            height="h-1.5"
          />
        </StatCard>

        <StatCard
          icon={Target}
          label="Avg daily focus"
          value={formatMinutes(stats.avgDailyFocus)}
          sub="Across the last 7 days"
          tone="cyan"
        />

        <StatCard
          icon={Flame}
          label="Current streak"
          value={`${stats.streak} ${stats.streak === 1 ? 'day' : 'days'}`}
          sub={
            stats.bestDay.minutes > 0
              ? `Best day: ${stats.bestDay.label} (${formatMinutes(stats.bestDay.minutes)})`
              : 'Finish a task to start your streak'
          }
          tone="amber"
        />
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-3">
        <div className="card p-5 lg:col-span-2">
          <PanelHeader
            title="Weekly focus rhythm"
            subtitle="Minutes of focused study per day"
            action={
              <span className="rounded-lg bg-white/[0.04] px-2 py-1 text-[10px] font-semibold text-slate-400">
                {formatMinutes(stats.weekFocus)} total
              </span>
            }
          />
          <div className="mb-2 flex items-center justify-between text-[10px] text-slate-500">
            <span>0m</span>
            <span>Peak {formatMinutes(Math.max(...week.map((day) => day.minutes), 0))}</span>
          </div>
          <BarChart
            id="analytics"
            data={week.map((day) => ({ label: day.label, value: day.minutes }))}
            height={180}
          />
          {stats.weekFocus === 0 && (
            <p className="mt-2 rounded-lg bg-white/[0.03] px-3 py-2 text-[11px] text-slate-500">
              No focus logged in the last 7 days yet. Complete a task to start building your
              chart.
            </p>
          )}
        </div>

        <div className="card flex flex-col p-5">
          <PanelHeader title="Task completion" subtitle="All-time progress" />
          <div className="flex flex-1 flex-col items-center justify-center gap-5">
            <Donut
              segments={donutSegments}
              size={170}
              thickness={16}
              centerLabel="Complete"
              centerValue={`${stats.completionRate}%`}
            />
            <div className="w-full space-y-2">
              {donutSegments.map((segment) => (
                <div
                  key={segment.label}
                  className="flex items-center justify-between rounded-lg bg-white/[0.025] px-2.5 py-2 text-[11px]"
                >
                  <span className="flex items-center gap-2 text-slate-400">
                    <span
                      className="h-2 w-2 rounded-full"
                      style={{ backgroundColor: segment.color }}
                    />
                    {segment.label}
                  </span>
                  <span className="font-semibold text-white">
                    {segment.value}
                    <span className="ml-1 font-normal text-slate-500">
                      ({percent(segment.value, stats.totalTasks)}%)
                    </span>
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-3">
        <div className="card p-5 lg:col-span-2">
          <PanelHeader
            title="Subject focus share"
            subtitle="Where your logged study time goes"
            action={
              <Button size="sm" variant="ghost" onClick={() => onNavigate('subjects')}>
                Subjects
                <ArrowUpRight size={12} />
              </Button>
            }
          />
          {subjectData.length === 0 ? (
            <EmptyState
              icon={Brain}
              title="No focus data yet"
              description="Complete a task and its estimated study time will appear here as focus minutes."
              className="border-0 bg-transparent py-8"
            />
          ) : (
            <div className="flex flex-col items-center gap-6 sm:flex-row sm:items-center">
              <Donut
                segments={subjectData.map((subject) => ({
                  label: subject.name,
                  value: subject.focus,
                  color: subject.color,
                }))}
                size={172}
                thickness={16}
                centerLabel="Focus"
                centerValue={formatMinutes(focusTotal)}
              />
              <div className="w-full flex-1 space-y-3">
                {subjectData.map((subject) => {
                  const share = percent(subject.focus, focusTotal);
                  return (
                    <div key={subject.name}>
                      <div className="mb-1 flex items-center justify-between gap-2 text-[11px]">
                        <span className="flex min-w-0 items-center gap-1.5 text-slate-300">
                          <span
                            className="h-1.5 w-1.5 shrink-0 rounded-full"
                            style={{ backgroundColor: subject.color }}
                          />
                          <span className="truncate">{subject.name}</span>
                        </span>
                        <span className="shrink-0 text-slate-500">
                          {formatMinutes(subject.focus)} · {share}%
                        </span>
                      </div>
                      <ProgressBar value={share} color={subject.color} height="h-1" />
                    </div>
                  );
                })}
              </div>
            </div>
          )}
          {subjectData.length > 0 && (
            <div className="mt-5 flex items-start gap-2.5 rounded-xl border border-white/[0.06] bg-white/[0.02] px-3.5 py-3">
              <Lightbulb size={14} className="mt-0.5 shrink-0 text-amber-300" />
              <p className="text-[10.5px] leading-relaxed text-slate-500">
                {percent(subjectData[0].focus, focusTotal) > 55
                  ? `${subjectData[0].name} takes ${percent(subjectData[0].focus, focusTotal)}% of your focus time. Consider balancing it with a lower-coverage subject this week.`
                  : 'Your focus is spread evenly across subjects. Keep rotating topics to stay sharp.'}
              </p>
            </div>
          )}
        </div>

        <div className="card p-5">
          <PanelHeader title="Smart insights" subtitle="Patterns in your study data" />
          <div className="flex flex-col gap-3">
            {insights.map((insight, index) => {
              const style = INSIGHT_STYLES[insight.tone] || INSIGHT_STYLES.violet;
              const Icon = style.icon;
              return (
                <div key={index} className="flex gap-3 rounded-xl bg-white/[0.025] p-3">
                  <span
                    className={cn(
                      'flex h-8 w-8 shrink-0 items-center justify-center rounded-lg',
                      style.classes
                    )}
                  >
                    <Icon size={14} />
                  </span>
                  <div>
                    <p className="text-[11.5px] font-semibold leading-snug text-slate-100">
                      {insight.title}
                    </p>
                    <p className="mt-1 text-[10.5px] leading-relaxed text-slate-500">
                      {insight.text}
                    </p>
                  </div>
                </div>
              );
            })}
            {insights.length === 0 && (
              <p className="rounded-xl bg-white/[0.025] p-3 text-[11px] text-slate-500">
                Finish a few tasks and personalised insights will appear here.
              </p>
            )}
          </div>
        </div>
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-3">
        <div className="card p-5 lg:col-span-2">
          <PanelHeader
            title="Consistency map"
            subtitle="Focus minutes over the last 6 weeks"
            action={
              <span className="rounded-lg bg-white/[0.04] px-2 py-1 text-[10px] font-semibold text-slate-400">
                {activeDays}/{eligibleDays} active days
              </span>
            }
          />
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex gap-2">
              <div className="grid grid-rows-7 gap-1.5 pr-1 text-[9px] font-medium text-slate-600">
                {DAY_SHORT.map((label, index) => (
                  <span
                    key={label}
                    className={cn(
                      'flex h-7 items-center sm:h-9',
                      index % 2 === 1 && 'opacity-0'
                    )}
                  >
                    {label}
                  </span>
                ))}
              </div>
              <div className="grid w-fit grid-flow-col grid-rows-7 auto-cols-max gap-1.5">
                {heatmap.days.map((day) => {
                  const ratio = day.minutes / heatmap.max;
                  const background = day.future
                    ? 'rgba(255,255,255,0.015)'
                    : day.minutes > 0
                      ? `rgba(139, 92, 246, ${0.2 + ratio * 0.7})`
                      : 'rgba(255,255,255,0.04)';
                  return (
                    <div
                      key={day.date}
                      title={
                        day.future
                          ? `${formatDateShort(day.date)} — upcoming`
                          : `${formatDateShort(day.date)} — ${formatMinutes(day.minutes)}`
                      }
                      className={cn(
                        'h-7 w-7 rounded-md border border-white/[0.03] transition duration-200 hover:scale-110 hover:border-white/20 sm:h-9 sm:w-9',
                        day.future && 'border-dashed opacity-50'
                      )}
                      style={{
                        backgroundColor: background,
                        boxShadow:
                          !day.future && day.minutes >= heatmap.max * 0.8
                            ? '0 0 12px rgba(139,92,246,0.35)'
                            : 'none',
                      }}
                    />
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2 sm:w-60 sm:grid-cols-1">
              <div className="rounded-xl border border-white/[0.05] bg-white/[0.025] px-3 py-2.5">
                <p className="text-[9px] font-semibold uppercase tracking-wider text-slate-500">
                  Active days
                </p>
                <p className="mt-0.5 text-sm font-bold text-white">
                  {activeDays}
                  <span className="text-[10px] font-medium text-slate-500">
                    /{eligibleDays}
                  </span>
                </p>
              </div>
              <div className="rounded-xl border border-white/[0.05] bg-white/[0.025] px-3 py-2.5">
                <p className="text-[9px] font-semibold uppercase tracking-wider text-slate-500">
                  Period focus
                </p>
                <p className="mt-0.5 text-sm font-bold text-white">
                  {formatMinutes(heatmapTotal)}
                </p>
              </div>
              <div className="rounded-xl border border-white/[0.05] bg-white/[0.025] px-3 py-2.5">
                <p className="text-[9px] font-semibold uppercase tracking-wider text-slate-500">
                  Best day
                </p>
                <p className="mt-0.5 truncate text-sm font-bold text-white">
                  {heatmapBest.date ? formatDateShort(heatmapBest.date) : '—'}
                  <span className="ml-1 text-[10px] font-medium text-slate-500">
                    {heatmapBest.minutes > 0 ? formatMinutes(heatmapBest.minutes) : ''}
                  </span>
                </p>
              </div>
            </div>
          </div>
          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-white/[0.05] pt-3 text-[9.5px] text-slate-500">
            <span className="flex items-center gap-1.5">
              Less
              <span className="h-2.5 w-2.5 rounded-sm bg-white/[0.04]" />
              <span className="h-2.5 w-2.5 rounded-sm bg-violet-500/30" />
              <span className="h-2.5 w-2.5 rounded-sm bg-violet-500/60" />
              <span className="h-2.5 w-2.5 rounded-sm bg-violet-400" />
              More
            </span>
            <span>
              Mon → Sun rows · {heatmap.weeks} weeks ·{' '}
              {formatMinutes(heatmapTotal)} logged
            </span>
          </div>
        </div>

        <div className="card p-5">
          <PanelHeader
            title="Priority pipeline"
            subtitle={`${activeTotal} active task${activeTotal === 1 ? '' : 's'}`}
          />
          <div className="flex flex-col gap-4">
            {[...PRIORITIES].sort((a, b) => priorityRank(b.value) - priorityRank(a.value)).map(
              (priority) => {
                const count = priorities[priority.value] || 0;
                const share = percent(count, activeTotal || 1);
                return (
                  <div key={priority.value}>
                    <div className="mb-1.5 flex items-center justify-between text-[11px]">
                      <span className="flex items-center gap-1.5 font-medium text-slate-300">
                        <span
                          className="h-1.5 w-1.5 rounded-full"
                          style={{ backgroundColor: priority.color }}
                        />
                        {priority.label} priority
                      </span>
                      <span className="font-semibold text-white">{count}</span>
                    </div>
                    <ProgressBar value={share} color={priority.color} height="h-1.5" />
                  </div>
                );
              }
            )}
          </div>
          <div className="mt-5 rounded-xl border border-white/[0.06] bg-white/[0.02] p-3">
            <p className="flex items-center gap-1.5 text-[10.5px] font-semibold text-slate-200">
              <Lightbulb size={12} className="text-amber-300" />
              Planner behaviour
            </p>
            <p className="mt-1 text-[10px] leading-relaxed text-slate-500">
              Sessions are scheduled by due date first, then priority. Long tasks are split into
              ~50 minute blocks with breaks.
            </p>
          </div>
          <div className="mt-3 text-[10px] text-slate-500">
            Today:{' '}
            <span className="font-semibold text-slate-300">
              {blocks.filter((block) => block.day === todayIdx).length} sessions
            </span>{' '}
            · Types:{' '}
            {Object.values(BLOCK_TYPE_MAP)
              .map((type) => type.label)
              .join(' · ')}
          </div>
        </div>
      </div>
    </div>
  );
}
