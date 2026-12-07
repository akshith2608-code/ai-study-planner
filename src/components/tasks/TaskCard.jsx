import { useState } from 'react';
import {
  CalendarDays,
  Check,
  Clock3,
  Pencil,
  Trash2,
  TriangleAlert,
} from 'lucide-react';
import { getDueMeta, formatDateShort } from '../../lib/date';
import { getSubjectColor, PRIORITY_MAP } from '../../lib/constants';
import { cn, formatMinutes } from '../../lib/utils';
import { useStudy } from '../../lib/store';
import { useToast } from '../ui/Toast';
import ConfirmDialog from '../ui/ConfirmDialog';

const toneClasses = {
  danger: 'text-rose-300',
  warn: 'text-amber-300',
  normal: 'text-slate-400',
  muted: 'text-slate-500',
};

export default function TaskCard({ task, onEdit, compact = false }) {
  const { toggleTask, deleteTask } = useStudy();
  const toast = useToast();
  const [confirmOpen, setConfirmOpen] = useState(false);

  const subjectColor = getSubjectColor(task.subject);
  const priority = PRIORITY_MAP[task.priority] || PRIORITY_MAP.medium;
  const due = getDueMeta(task.dueDate);

  const handleToggle = () => {
    toggleTask(task.id);
    toast(
      task.completed ? 'Task moved back to active.' : 'Nice work — task completed!',
      { tone: task.completed ? 'info' : 'success' }
    );
  };

  const handleDelete = () => {
    deleteTask(task.id);
    toast('Task deleted.', { tone: 'info' });
  };

  return (
    <>
      <div
        className={cn(
          'group flex gap-3 rounded-2xl border border-white/[0.07] bg-white/[0.025] p-3.5 transition-all duration-200 hover:border-white/[0.14] hover:bg-white/[0.045] sm:p-4',
          task.completed && 'border-white/[0.04] bg-white/[0.015]'
        )}
      >
        <button
          type="button"
          onClick={handleToggle}
          aria-label={task.completed ? 'Mark task as active' : 'Mark task as complete'}
          aria-pressed={task.completed}
          className={cn(
            'mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition-all duration-200',
            task.completed
              ? 'animate-pop border-emerald-400/60 bg-emerald-500/80 text-white'
              : 'border-white/20 bg-white/[0.02] text-transparent hover:border-violet-400/70 hover:bg-violet-500/10'
          )}
        >
          <Check size={13} strokeWidth={3} />
        </button>

        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-3">
            <h3
              className={cn(
                'min-w-0 flex-1 text-[13.5px] font-semibold leading-snug text-slate-100 transition',
                task.completed && 'text-slate-500 line-through decoration-slate-600'
              )}
            >
              {task.title}
            </h3>
            <div className="flex shrink-0 items-center gap-0.5">
              <button
                type="button"
                onClick={() => onEdit(task)}
                aria-label={`Edit ${task.title}`}
                className="flex h-7 w-7 items-center justify-center rounded-lg text-slate-500 transition hover:bg-white/[0.08] hover:text-violet-300"
              >
                <Pencil size={13} />
              </button>
              <button
                type="button"
                onClick={() => setConfirmOpen(true)}
                aria-label={`Delete ${task.title}`}
                className="flex h-7 w-7 items-center justify-center rounded-lg text-slate-500 transition hover:bg-rose-500/10 hover:text-rose-300"
              >
                <Trash2 size={13} />
              </button>
            </div>
          </div>

          <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-[11px]">
            <span className="inline-flex items-center gap-1.5 font-medium text-slate-300">
              <span
                className="h-1.5 w-1.5 rounded-full"
                style={{ backgroundColor: subjectColor }}
              />
              {task.subject}
            </span>

            {!compact && (
              <span
                className="inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 font-semibold"
                style={{
                  color: priority.color,
                  backgroundColor: `${priority.color}14`,
                }}
              >
                <span
                  className="h-1 w-1 rounded-full"
                  style={{ backgroundColor: priority.color }}
                />
                {priority.label}
              </span>
            )}

            <span
              className={cn(
                'inline-flex items-center gap-1',
                task.completed ? 'text-emerald-300/80' : toneClasses[due.tone]
              )}
            >
              {task.completed ? (
                <>
                  <Check size={11} />
                  Completed{task.completedAt ? ` ${formatDateShort(task.completedAt)}` : ''}
                </>
              ) : (
                <>
                  {due.overdue ? <TriangleAlert size={11} /> : <CalendarDays size={11} />}
                  {due.label}
                </>
              )}
            </span>

            <span className="inline-flex items-center gap-1 text-slate-500">
              <Clock3 size={11} />
              {formatMinutes(task.estimatedMinutes)}
            </span>
          </div>

          {task.notes && !task.completed && !compact && (
            <p className="mt-2 line-clamp-2 text-[11.5px] leading-relaxed text-slate-500">
              {task.notes}
            </p>
          )}
        </div>
      </div>

      <ConfirmDialog
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        onConfirm={handleDelete}
        title="Delete this task?"
        message={`"${task.title}" and its focus log will be removed. This can't be undone.`}
        confirmLabel="Delete task"
      />
    </>
  );
}
