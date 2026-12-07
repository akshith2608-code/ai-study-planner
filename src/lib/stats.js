import { addDays, blockDuration, lastNDates, mondayIndex, toISODate, todayISO } from './date';
import { getSubjectColor, priorityRank } from './constants';
import { percent } from './utils';

export function focusByDay(logs, days = 7) {
  const dates = lastNDates(days);
  const totals = new Map(dates.map((date) => [date, 0]));
  logs.forEach((log) => {
    if (totals.has(log.date)) {
      totals.set(log.date, totals.get(log.date) + (Number(log.minutes) || 0));
    }
  });
  return dates.map((date) => {
    const parsed = new Date(`${date}T00:00:00`);
    return {
      date,
      label: parsed.toLocaleDateString('en-US', { weekday: 'short' }),
      minutes: totals.get(date) || 0,
    };
  });
}

export function computeStreak(logs) {
  const activeDays = new Set(
    logs.filter((log) => (Number(log.minutes) || 0) > 0).map((log) => log.date)
  );
  if (!activeDays.size) return 0;

  let cursor = new Date();
  if (!activeDays.has(todayISO())) {
    cursor = addDays(cursor, -1);
    if (!activeDays.has(toISODate(cursor))) return 0;
  }

  let streak = 0;
  while (activeDays.has(toISODate(cursor))) {
    streak += 1;
    cursor = addDays(cursor, -1);
  }
  return streak;
}

export function getSubjectStats(tasks, logs) {
  const map = new Map();

  const ensure = (name) => {
    const key = (name || 'General Studies').trim();
    if (!map.has(key)) {
      map.set(key, {
        name: key,
        color: getSubjectColor(key),
        total: 0,
        done: 0,
        focus: 0,
        overdue: 0,
        dueToday: 0,
        upcoming: null,
      });
    }
    return map.get(key);
  };

  tasks.forEach((task) => {
    const entry = ensure(task.subject);
    entry.total += 1;
    if (task.completed) entry.done += 1;
    if (!task.completed && task.dueDate) {
      if (task.dueDate < todayISO()) entry.overdue += 1;
      if (task.dueDate === todayISO()) entry.dueToday += 1;
    }
    if (!task.completed) {
      if (!entry.upcoming || (task.dueDate || '9999') < (entry.upcoming.dueDate || '9999')) {
        entry.upcoming = task;
      }
    }
  });

  logs.forEach((log) => {
    const entry = ensure(log.subject);
    entry.focus += Number(log.minutes) || 0;
  });

  return [...map.values()]
    .map((entry) => ({
      ...entry,
      progress: percent(entry.done, entry.total),
      active: entry.total - entry.done,
    }))
    .sort((a, b) => b.focus - a.focus || b.total - a.total);
}

export function getOverallStats(tasks, logs, blocks) {
  const today = todayISO();
  const active = tasks.filter((task) => !task.completed);
  const completed = tasks.filter((task) => task.completed);
  const totalToday = logs
    .filter((log) => log.date === today)
    .reduce((sum, log) => sum + (Number(log.minutes) || 0), 0);
  const yesterday = toISODate(addDays(new Date(), -1));
  const yesterdayFocus = logs
    .filter((log) => log.date === yesterday)
    .reduce((sum, log) => sum + (Number(log.minutes) || 0), 0);
  const week = focusByDay(logs, 7);
  const prevWeek = focusByDay(logs, 14).slice(0, 7);
  const weekFocus = week.reduce((sum, day) => sum + day.minutes, 0);
  const prevWeekFocus = prevWeek.reduce((sum, day) => sum + day.minutes, 0);
  const totalFocus = logs.reduce((sum, log) => sum + (Number(log.minutes) || 0), 0);
  const todayIdx = mondayIndex(new Date());
  const todayBlocks = blocks.filter((entry) => entry.day === todayIdx);

  const bestDay = week.reduce(
    (best, day) => (day.minutes > best.minutes ? day : best),
    { minutes: 0, label: '—' }
  );

  return {
    totalTasks: tasks.length,
    activeCount: active.length,
    completedCount: completed.length,
    completionRate: percent(completed.length, tasks.length),
    dueToday: active.filter((task) => task.dueDate === today).length,
    overdue: active.filter((task) => task.dueDate && task.dueDate < today).length,
    upcoming: active.filter(
      (task) => task.dueDate && task.dueDate > today && task.dueDate <= toISODate(addDays(new Date(), 7))
    ).length,
    todayFocus: totalToday,
    yesterdayFocus,
    weekFocus,
    prevWeekFocus,
    totalFocus,
    streak: computeStreak(logs),
    bestDay,
    todayBlocks,
    scheduledToday: todayBlocks.reduce((sum, entry) => sum + blockDuration(entry), 0),
    avgDailyFocus: Math.round(weekFocus / 7),
    focusDelta: weekFocus - prevWeekFocus,
    activeTasks: active,
  };
}

export function getPriorityBreakdown(tasks) {
  const active = tasks.filter((task) => !task.completed);
  const map = { high: 0, medium: 0, low: 0 };
  active.forEach((task) => {
    map[task.priority] = (map[task.priority] || 0) + 1;
  });
  return map;
}

export function sortTasks(list, sortBy = 'due') {
  const sorted = [...list];
  if (sortBy === 'priority') {
    sorted.sort(
      (a, b) =>
        priorityRank(b.priority) - priorityRank(a.priority) ||
        String(a.dueDate || '9999').localeCompare(String(b.dueDate || '9999'))
    );
  } else if (sortBy === 'newest') {
    sorted.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
  } else {
    sorted.sort(
      (a, b) =>
        String(a.dueDate || '9999-12-31').localeCompare(String(b.dueDate || '9999-12-31')) ||
        priorityRank(b.priority) - priorityRank(a.priority)
    );
  }
  return sorted;
}

export function buildInsights(tasks, logs, stats) {
  const subjects = getSubjectStats(tasks, logs).filter((subject) => subject.focus > 0);
  const top = subjects[0];
  const week = focusByDay(logs, 7);
  const bestDay = week.reduce(
    (best, day) => (day.minutes > best.minutes ? day : best),
    { minutes: 0, label: '—' }
  );
  const insights = [];

  if (top) {
    const share = percent(top.focus, Math.max(stats.totalFocus, 1));
    insights.push({
      tone: 'violet',
      title: `${top.name} is your focus leader`,
      text: `${top.focus} minutes logged — about ${share}% of all your focus time.`,
    });
  }

  if (bestDay.minutes > 0) {
    insights.push({
      tone: 'cyan',
      title: `${bestDay.label} was your strongest day`,
      text: `You logged ${bestDay.minutes} minutes of deep work on ${bestDay.label}. Try repeating that routine.`,
    });
  }

  insights.push({
    tone: stats.completionRate >= 60 ? 'emerald' : 'amber',
    title: `Completion rate is ${stats.completionRate}%`,
    text:
      stats.completionRate >= 60
        ? 'Strong follow-through. Keep tasks small enough to finish in one sitting.'
        : 'Try breaking big tasks into 25–45 minute chunks to build momentum.',
  });

  if (stats.overdue > 0) {
    insights.push({
      tone: 'rose',
      title: `${stats.overdue} task${stats.overdue === 1 ? '' : 's'} need${stats.overdue === 1 ? 's' : ''} a rescue`,
      text: 'Reschedule overdue work with the AI planner so nothing slips through the week.',
    });
  } else if (stats.streak > 0) {
    insights.push({
      tone: 'emerald',
      title: `${stats.streak}-day focus streak`,
      text: 'One small session today is enough to keep the streak alive.',
    });
  }

  return insights.slice(0, 4);
}

export function buildHeatmap(logs, weeks = 4) {
  const today = new Date();
  const todayIdx = mondayIndex(today);
  const start = addDays(today, -todayIdx - (weeks - 1) * 7);
  const totalDays = weeks * 7;
  const dates = Array.from({ length: totalDays }, (_, index) =>
    toISODate(addDays(start, index))
  );
  const totals = new Map(dates.map((date) => [date, 0]));
  logs.forEach((log) => {
    if (totals.has(log.date)) {
      totals.set(log.date, totals.get(log.date) + (Number(log.minutes) || 0));
    }
  });
  const todayStr = todayISO();
  const values = dates.map((date) => ({
    date,
    minutes: totals.get(date) || 0,
    future: date > todayStr,
  }));
  const max = Math.max(...values.map((value) => value.minutes), 1);
  return { days: values, max, weeks };
}
