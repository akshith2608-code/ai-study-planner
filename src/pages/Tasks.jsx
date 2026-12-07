import { useMemo, useState } from 'react';
import {
  ArrowUpDown,
  CalendarClock,
  CheckCircle2,
  CircleDashed,
  Filter,
  ListChecks,
  Plus,
  Search,
  Star,
} from 'lucide-react';
import { useStudy } from '../lib/store';
import { sortTasks } from '../lib/stats';
import { getSubjectColor } from '../lib/constants';
import { cn } from '../lib/utils';
import PageHeader from '../components/ui/PageHeader';
import Button from '../components/ui/Button';
import EmptyState from '../components/ui/EmptyState';
import TaskCard from '../components/tasks/TaskCard';
import { inputClass } from '../components/ui/Form';
import { todayISO } from '../lib/date';

const STATUS_TABS = [
  { value: 'all', label: 'All tasks' },
  { value: 'active', label: 'Active' },
  { value: 'completed', label: 'Completed' },
];

export default function Tasks({ onAddTask, onEditTask }) {
  const { state } = useStudy();
  const { tasks } = state;

  const [query, setQuery] = useState('');
  const [status, setStatus] = useState('all');
  const [subject, setSubject] = useState('all');
  const [priority, setPriority] = useState('all');
  const [sortBy, setSortBy] = useState('due');

  const counts = useMemo(() => {
    const today = todayISO();
    const completed = tasks.filter((task) => task.completed).length;
    return {
      total: tasks.length,
      active: tasks.length - completed,
      completed,
      overdue: tasks.filter((task) => !task.completed && task.dueDate && task.dueDate < today)
        .length,
    };
  }, [tasks]);

  const subjects = useMemo(
    () => [...new Set(tasks.map((task) => task.subject).filter(Boolean))].sort(),
    [tasks]
  );

  const filtered = useMemo(() => {
    const search = query.trim().toLowerCase();
    const list = tasks.filter((task) => {
      const matchesQuery =
        !search ||
        task.title.toLowerCase().includes(search) ||
        task.subject.toLowerCase().includes(search) ||
        (task.notes || '').toLowerCase().includes(search);
      const matchesStatus =
        status === 'all' ||
        (status === 'active' && !task.completed) ||
        (status === 'completed' && task.completed);
      const matchesSubject = subject === 'all' || task.subject === subject;
      const matchesPriority = priority === 'all' || task.priority === priority;
      return matchesQuery && matchesStatus && matchesSubject && matchesPriority;
    });
    return sortTasks(list, sortBy);
  }, [tasks, query, status, subject, priority, sortBy]);

  const activeTasks = filtered.filter((task) => !task.completed);
  const completedTasks = filtered
    .filter((task) => task.completed)
    .sort((a, b) => String(b.completedAt || '').localeCompare(String(a.completedAt || '')));

  const hasFilters = query || subject !== 'all' || priority !== 'all' || status !== 'all';

  const clearFilters = () => {
    setQuery('');
    setSubject('all');
    setPriority('all');
    setStatus('all');
  };

  const summary = [
    { label: 'Total tasks', value: counts.total, icon: ListChecks, color: 'text-violet-300' },
    { label: 'Active', value: counts.active, icon: CircleDashed, color: 'text-cyan-300' },
    { label: 'Completed', value: counts.completed, icon: CheckCircle2, color: 'text-emerald-300' },
    { label: 'Overdue', value: counts.overdue, icon: CalendarClock, color: 'text-rose-300' },
  ];

  return (
    <div>
      <PageHeader
        eyebrow="Task manager"
        title="Your study tasks"
        subtitle="Capture everything you need to do, rank it by priority, and let the planner build focused sessions around it."
        actions={
          <Button variant="primary" onClick={() => onAddTask()}>
            <Plus size={16} />
            Add task
          </Button>
        }
      />

      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4 sm:gap-3">
        {summary.map((item) => {
          const Icon = item.icon;
          return (
            <div key={item.label} className="card flex items-center gap-3 p-3.5">
              <span className={cn('flex h-9 w-9 items-center justify-center rounded-xl bg-white/[0.04]', item.color)}>
                <Icon size={16} />
              </span>
              <div>
                <p className="text-lg font-bold leading-none text-white">{item.value}</p>
                <p className="mt-1 text-[10px] font-medium uppercase tracking-wider text-slate-500">
                  {item.label}
                </p>
              </div>
            </div>
          );
        })}
      </div>

      <div className="card mt-4 p-3.5 sm:p-4">
        <div className="flex flex-col gap-3">
          <div className="flex items-center gap-2 rounded-xl border border-white/[0.08] bg-white/[0.025] px-3 py-2 focus-within:border-violet-400/50 focus-within:ring-4 focus-within:ring-violet-500/10">
            <Search size={15} className="shrink-0 text-slate-500" />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search tasks, subjects or notes…"
              aria-label="Search tasks"
              className="w-full bg-transparent text-sm text-slate-100 outline-none placeholder:text-slate-500"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                className="text-[10px] font-semibold text-slate-500 hover:text-slate-300"
              >
                Clear
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-1.5 rounded-lg bg-white/[0.02] px-1 py-1">
              {STATUS_TABS.map((tab) => (
                <button
                  key={tab.value}
                  type="button"
                  onClick={() => setStatus(tab.value)}
                  aria-pressed={status === tab.value}
                  className={cn(
                    'rounded-md px-2.5 py-1.5 text-[11px] font-semibold transition',
                    status === tab.value
                      ? 'bg-violet-500/20 text-violet-200'
                      : 'text-slate-500 hover:text-slate-300'
                  )}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="ml-auto flex flex-wrap items-center gap-2">
              <div className="flex items-center gap-1.5">
                <Filter size={12} className="text-slate-500" />
                <select
                  aria-label="Filter by subject"
                  className={cn(inputClass, 'h-8 w-auto min-w-[118px] py-0 text-[11px]')}
                  value={subject}
                  onChange={(event) => setSubject(event.target.value)}
                >
                  <option value="all">All subjects</option>
                  {subjects.map((name) => (
                    <option key={name} value={name}>
                      {name}
                    </option>
                  ))}
                </select>
              </div>

              <select
                aria-label="Filter by priority"
                className={cn(inputClass, 'h-8 w-auto min-w-[110px] py-0 text-[11px]')}
                value={priority}
                onChange={(event) => setPriority(event.target.value)}
              >
                <option value="all">All priorities</option>
                <option value="high">High</option>
                <option value="medium">Medium</option>
                <option value="low">Low</option>
              </select>

              <div className="flex items-center gap-1.5">
                <ArrowUpDown size={12} className="text-slate-500" />
                <select
                  aria-label="Sort tasks"
                  className={cn(inputClass, 'h-8 w-auto min-w-[120px] py-0 text-[11px]')}
                  value={sortBy}
                  onChange={(event) => setSortBy(event.target.value)}
                >
                  <option value="due">Due date</option>
                  <option value="priority">Priority</option>
                  <option value="newest">Newest</option>
                </select>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="mt-4">
        {filtered.length === 0 ? (
          <EmptyState
            icon={hasFilters ? Search : Star}
            title={hasFilters ? 'No tasks match those filters' : 'Your task list is empty'}
            description={
              hasFilters
                ? 'Try a different subject, priority or search term.'
                : 'Add your first study task and StudyFlow will help you plan the week around it.'
            }
            action={
              hasFilters ? (
                <Button size="sm" variant="secondary" onClick={clearFilters}>
                  Clear filters
                </Button>
              ) : (
                <Button size="sm" variant="primary" onClick={() => onAddTask()}>
                  <Plus size={14} />
                  Add your first task
                </Button>
              )
            }
            className="py-16"
          />
        ) : (
          <div className="flex flex-col gap-6">
            {(status === 'all' || status === 'active') && activeTasks.length > 0 && (
              <section>
                <div className="mb-2.5 flex items-center gap-2">
                  <h2 className="text-xs font-bold uppercase tracking-[0.14em] text-slate-400">
                    Active
                  </h2>
                  <span className="rounded-md bg-white/[0.06] px-1.5 py-0.5 text-[10px] font-semibold text-slate-400">
                    {activeTasks.length}
                  </span>
                </div>
                <div className="grid gap-2.5 md:grid-cols-2">
                  {activeTasks.map((task) => (
                    <TaskCard key={task.id} task={task} onEdit={onEditTask} />
                  ))}
                </div>
              </section>
            )}

            {(status === 'all' || status === 'completed') && completedTasks.length > 0 && (
              <section>
                <div className="mb-2.5 flex items-center gap-2">
                  <h2 className="text-xs font-bold uppercase tracking-[0.14em] text-slate-400">
                    Completed
                  </h2>
                  <span className="rounded-md bg-emerald-500/10 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-300">
                    {completedTasks.length}
                  </span>
                </div>
                <div className="grid gap-2.5 md:grid-cols-2">
                  {completedTasks.map((task) => (
                    <TaskCard key={task.id} task={task} onEdit={onEditTask} />
                  ))}
                </div>
              </section>
            )}
          </div>
        )}
      </div>

      {filtered.length > 0 && (
        <p className="mt-6 text-center text-[11px] text-slate-600">
          {filtered.length} task{filtered.length === 1 ? '' : 's'} shown · everything is saved
          automatically in your browser
        </p>
      )}
    </div>
  );
}
