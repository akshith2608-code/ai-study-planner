import { useEffect, useMemo, useState } from 'react';
import { CalendarPlus, Sparkles, Wand2 } from 'lucide-react';
import { useStudy } from '../lib/store';
import {
  addDays,
  blockDuration,
  DAY_NAMES,
  DAY_SHORT,
  formatDateMedium,
  mondayIndex,
  toISODate,
} from '../lib/date';
import { getSubjectColor } from '../lib/constants';
import { cn, formatMinutes } from '../lib/utils';
import PageHeader from '../components/ui/PageHeader';
import Button from '../components/ui/Button';
import DayTimeline from '../components/timetable/DayTimeline';
import BlockForm from '../components/timetable/BlockForm';

export default function Timetable({ onAutoPlan, planHint }) {
  const { state } = useStudy();
  const { tasks, blocks } = state;
  const todayIdx = mondayIndex();
  const [selectedDay, setSelectedDay] = useState(todayIdx);
  const [editor, setEditor] = useState({ open: false, block: null });

  useEffect(() => {
    if (planHint && Number.isInteger(planHint.day)) {
      setSelectedDay(planHint.day);
    }
  }, [planHint]);

  const weekStart = addDays(new Date(), -todayIdx);
  const weekDays = useMemo(
    () =>
      Array.from({ length: 7 }, (_, index) => {
        const date = addDays(weekStart, index);
        return {
          index,
          short: DAY_SHORT[index],
          name: DAY_NAMES[index],
          dateNumber: date.getDate(),
          iso: toISODate(date),
        };
      }),
    [weekStart]
  );

  const blocksByDay = useMemo(() => {
    const map = Array.from({ length: 7 }, () => []);
    blocks.forEach((block) => {
      if (map[block.day]) map[block.day].push(block);
    });
    map.forEach((list) => list.sort((a, b) => a.start.localeCompare(b.start)));
    return map;
  }, [blocks]);

  const weekStats = useMemo(() => {
    const totalMinutes = blocks.reduce((sum, block) => sum + blockDuration(block), 0);
    const maxDay = Math.max(
      1,
      ...blocksByDay.map((list) => list.reduce((sum, block) => sum + blockDuration(block), 0))
    );
    const pendingTasks = tasks.filter((task) => !task.completed).length;
    return { totalMinutes, maxDay, pendingTasks };
  }, [blocks, blocksByDay, tasks]);

  const openAdd = (day = selectedDay) => setEditor({ open: true, block: null, day });
  const openEdit = (block) => setEditor({ open: true, block });

  return (
    <div>
      <PageHeader
        eyebrow="Weekly schedule"
        title="Daily timetable"
        subtitle="Shape your week around focused blocks. Manual sessions stay put — the AI planner fills the free gaps."
        actions={
          <>
            <Button variant="secondary" onClick={() => openAdd(selectedDay)}>
              <CalendarPlus size={16} />
              Add session
            </Button>
            <Button variant="primary" onClick={onAutoPlan}>
              <Wand2 size={16} />
              Auto-plan week
            </Button>
          </>
        }
      />

      <div className="card mb-4 p-2 sm:p-2.5">
        <div className="grid grid-cols-7 gap-1 sm:gap-1.5">
          {weekDays.map((day) => {
            const isSelected = selectedDay === day.index;
            const isToday = day.index === todayIdx;
            const count = blocksByDay[day.index].length;
            return (
              <button
                key={day.index}
                type="button"
                onClick={() => setSelectedDay(day.index)}
                aria-pressed={isSelected}
                className={cn(
                  'relative flex flex-col items-center gap-0.5 rounded-xl px-1 py-2.5 transition sm:py-3',
                  isSelected
                    ? 'bg-gradient-to-b from-violet-500/25 to-violet-500/5 text-white shadow-[inset_0_0_0_1px_rgba(167,139,250,0.3)]'
                    : 'text-slate-400 hover:bg-white/[0.04] hover:text-slate-200'
                )}
              >
                <span className="text-[9px] font-bold uppercase tracking-wider sm:text-[10px]">
                  {day.short}
                </span>
                <span
                  className={cn(
                    'text-base font-bold leading-none sm:text-lg',
                    isSelected ? 'text-white' : isToday ? 'text-violet-300' : 'text-slate-300'
                  )}
                >
                  {day.dateNumber}
                </span>
                <span className="mt-0.5 flex h-1 items-center gap-0.5">
                  {count > 0 ? (
                    Array.from({ length: Math.min(count, 3) }, (_, dot) => (
                      <span
                        key={dot}
                        className={cn(
                          'h-1 w-1 rounded-full',
                          isSelected ? 'bg-violet-300' : 'bg-slate-600'
                        )}
                      />
                    ))
                  ) : (
                    <span className="h-1 w-1 rounded-full bg-transparent" />
                  )}
                </span>
                {isToday && (
                  <span className="absolute right-1 top-1 h-1 w-1 rounded-full bg-cyan-300" />
                )}
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_320px]">
        <div className="min-w-0">
          <DayTimeline
            dayIndex={selectedDay}
            blocks={blocksByDay[selectedDay]}
            onAdd={openAdd}
            onEdit={openEdit}
          />
          <div className="mt-3 flex items-center justify-between gap-3 rounded-xl border border-white/[0.05] bg-white/[0.015] px-3.5 py-2.5">
            <p className="text-[10.5px] leading-relaxed text-slate-500">
              {formatDateMedium(weekDays[selectedDay].iso)} · Tip: protect a 10-minute break
              between long sessions.
            </p>
            <span className="hidden shrink-0 text-[10px] font-semibold text-slate-500 sm:block">
              {blocksByDay[selectedDay].length} sessions
            </span>
          </div>
        </div>

        <aside className="flex flex-col gap-4">
          <div className="card p-5">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h2 className="section-title">Week at a glance</h2>
                <p className="mt-0.5 text-[11px] text-slate-500">
                  {blocks.length} sessions · {formatMinutes(weekStats.totalMinutes)}
                </p>
              </div>
              <span className="rounded-lg bg-violet-500/10 px-2 py-1 text-[10px] font-bold text-violet-300">
                {blocks.filter((block) => block.generated).length} AI
              </span>
            </div>
            <div className="flex flex-col gap-2.5">
              {weekDays.map((day) => {
                const list = blocksByDay[day.index];
                const minutes = list.reduce((sum, block) => sum + blockDuration(block), 0);
                const subjects = [...new Set(list.map((block) => block.subject))].slice(0, 3);
                const isSelected = selectedDay === day.index;
                return (
                  <button
                    key={day.index}
                    type="button"
                    onClick={() => setSelectedDay(day.index)}
                    className={cn(
                      'rounded-lg px-2 py-1.5 text-left transition',
                      isSelected ? 'bg-white/[0.05]' : 'hover:bg-white/[0.03]'
                    )}
                  >
                    <div className="flex items-center justify-between gap-2 text-[10.5px]">
                      <span
                        className={cn(
                          'font-semibold',
                          isSelected ? 'text-violet-200' : 'text-slate-400'
                        )}
                      >
                        {day.short}
                        {day.index === todayIdx && (
                          <span className="ml-1 text-[8px] uppercase text-cyan-300">today</span>
                        )}
                      </span>
                      <span className="text-slate-500">
                        {minutes > 0 ? formatMinutes(minutes) : 'Free'}
                      </span>
                    </div>
                    <div className="mt-1.5 h-1 overflow-hidden rounded-full bg-white/[0.05]">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-violet-500 to-cyan-400 transition-all"
                        style={{ width: `${Math.round((minutes / weekStats.maxDay) * 100)}%` }}
                      />
                    </div>
                    {subjects.length > 0 && (
                      <div className="mt-1.5 flex flex-wrap gap-1">
                        {subjects.map((subject) => (
                          <span
                            key={subject}
                            className="flex items-center gap-1 text-[9px] text-slate-500"
                          >
                            <span
                              className="h-1 w-1 rounded-full"
                              style={{ backgroundColor: getSubjectColor(subject) }}
                            />
                            {subject}
                          </span>
                        ))}
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="relative overflow-hidden rounded-2xl border border-violet-400/15 bg-gradient-to-br from-violet-500/15 via-fuchsia-500/[0.06] to-cyan-500/[0.04] p-5">
            <div className="pointer-events-none absolute -right-10 -top-10 h-32 w-32 rounded-full bg-violet-500/20 blur-3xl" />
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-violet-500/20 text-violet-200">
              <Sparkles size={17} />
            </span>
            <h3 className="mt-3 text-sm font-semibold text-white">Smart week builder</h3>
            <p className="mt-1.5 text-[11px] leading-relaxed text-slate-400">
              {weekStats.pendingTasks > 0
                ? `${weekStats.pendingTasks} active task${weekStats.pendingTasks === 1 ? '' : 's'} — the planner will slot them into free evening time, prioritising what's due first.`
                : 'All tasks are complete. Add something new and the planner will find time for it.'}
            </p>
            <Button size="sm" variant="soft" className="mt-3 w-full" onClick={onAutoPlan}>
              <Wand2 size={13} />
              Generate smart plan
            </Button>
            <p className="mt-2.5 text-center text-[9px] text-slate-500">
              Local heuristic · no API keys · replaces previous AI sessions
            </p>
          </div>
        </aside>
      </div>

      <BlockForm
        open={editor.open}
        block={editor.block}
        defaultDay={editor.day ?? selectedDay}
        onClose={() => setEditor({ open: false, block: null })}
      />
    </div>
  );
}
