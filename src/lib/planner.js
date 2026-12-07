import { addDays, mondayIndex, minutesToTime, timeToMinutes, toISODate, todayISO } from './date';
import { priorityRank } from './constants';
import { uid } from './utils';

export const PLANNER_WINDOW = { startHour: 16, endHour: 21 };
const SESSION_MINUTES = 50;
const BREAK_MINUTES = 10;
const MIN_SESSION = 20;
const MAX_SESSIONS_PER_DAY = 3;

/**
 * A lightweight, fully local "AI" planner. It prioritises tasks by due date and
 * priority, then fills free evening slots around existing timetable sessions.
 * No API keys, no network calls — the logic runs in the browser.
 */
export function generateWeekPlan(tasks, blocks, options = {}) {
  const startHour = options.startHour ?? PLANNER_WINDOW.startHour;
  const endHour = options.endHour ?? PLANNER_WINDOW.endHour;
  const days = options.days ?? 7;
  const now = new Date();
  const today = todayISO();

  // Earliest due first, then highest priority. The queue is rotated after each
  // session so long tasks don't monopolise a single evening.
  const queue = tasks
    .filter((task) => !task.completed)
    .map((task) => ({
      ...task,
      remaining: Math.max(MIN_SESSION, Number(task.estimatedMinutes) || 45),
    }))
    .sort((a, b) => {
      const dueCompare = String(a.dueDate || '2999-12-31').localeCompare(
        String(b.dueDate || '2999-12-31')
      );
      if (dueCompare !== 0) return dueCompare;
      return priorityRank(b.priority) - priorityRank(a.priority);
    });

  if (!queue.length) return [];

  // Manual sessions only — previously generated plans are replaced each time.
  const manualBlocks = blocks.filter((entry) => !entry.generated);
  const planned = [];

  for (let offset = 0; offset < days && queue.length; offset += 1) {
    const date = addDays(now, offset);
    const dateISO = toISODate(date);
    const dayIndex = mondayIndex(date);
    const busy = manualBlocks
      .filter((entry) => entry.day === dayIndex)
      .map((entry) => [timeToMinutes(entry.start), timeToMinutes(entry.end)])
      .sort((a, b) => a[0] - b[0]);

    let cursor = startHour * 60;

    if (dateISO === today) {
      const current = now.getHours() * 60 + now.getMinutes();
      const rounded = Math.ceil(current / 30) * 30;
      cursor = Math.max(cursor, rounded + 10);
    }

    const dayEnd = endHour * 60;
    let sessionsToday = 0;

    while (queue.length && sessionsToday < MAX_SESSIONS_PER_DAY) {
      if (cursor + MIN_SESSION > dayEnd) break;

      const conflict = busy.find(
        ([start, end]) => cursor < end && cursor + MIN_SESSION > start
      );
      if (conflict) {
        cursor = conflict[1] + BREAK_MINUTES;
        continue;
      }

      const task = queue[0];
      const available = dayEnd - cursor;
      const duration = Math.max(
        MIN_SESSION,
        Math.min(SESSION_MINUTES, task.remaining, available)
      );

      planned.push({
        id: uid(),
        day: dayIndex,
        start: minutesToTime(cursor),
        end: minutesToTime(cursor + duration),
        title: task.title,
        subject: task.subject,
        type: 'focus',
        taskId: task.id,
        generated: true,
      });

      task.remaining -= duration;
      sessionsToday += 1;
      cursor += duration + BREAK_MINUTES;

      if (task.remaining <= 0) {
        queue.shift();
      } else {
        queue.push(queue.shift());
      }
    }
  }

  return planned;
}
