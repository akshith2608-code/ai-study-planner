import { useEffect, useMemo, useState } from 'react';
import { CalendarDays, Check, Clock3, Flag, ListPlus, Pencil } from 'lucide-react';
import Modal from '../ui/Modal';
import Button from '../ui/Button';
import { Field, inputClass, SubjectInput } from '../ui/Form';
import { ESTIMATE_PRESETS, PRIORITIES, SUBJECT_SUGGESTIONS } from '../../lib/constants';
import { getSubjectColor } from '../../lib/constants';
import { cn } from '../../lib/utils';
import { todayISO } from '../../lib/date';
import { useStudy } from '../../lib/store';
import { useToast } from '../ui/Toast';

function emptyForm() {
  return {
    title: '',
    subject: '',
    priority: 'medium',
    dueDate: todayISO(),
    estimatedMinutes: 45,
    notes: '',
  };
}

export default function TaskForm({ open, task, onClose }) {
  const { state, addTask, updateTask } = useStudy();
  const toast = useToast();
  const [form, setForm] = useState(emptyForm);
  const [errors, setErrors] = useState({});

  const subjectSuggestions = useMemo(() => {
    const fromTasks = state.tasks.map((entry) => entry.subject).filter(Boolean);
    return [...new Set([...SUBJECT_SUGGESTIONS, ...fromTasks])].sort();
  }, [state.tasks]);

  useEffect(() => {
    if (!open) return;
    setErrors({});
    if (task) {
      setForm({
        title: task.title || '',
        subject: task.subject || '',
        priority: task.priority || 'medium',
        dueDate: task.dueDate || todayISO(),
        estimatedMinutes: task.estimatedMinutes || 45,
        notes: task.notes || '',
      });
    } else {
      setForm(emptyForm());
    }
  }, [open, task]);

  const update = (key, value) => {
    setForm((current) => ({ ...current, [key]: value }));
    if (errors[key]) setErrors((current) => ({ ...current, [key]: undefined }));
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    const nextErrors = {};
    if (!form.title.trim()) nextErrors.title = 'Give your task a clear title.';
    if (!form.subject.trim()) nextErrors.subject = 'Pick or type a subject.';
    const minutes = Number(form.estimatedMinutes);
    if (!minutes || minutes < 5) nextErrors.estimatedMinutes = 'Add at least 5 minutes.';
    if (minutes > 600) nextErrors.estimatedMinutes = 'Keep it under 10 hours.';
    if (!form.dueDate) nextErrors.dueDate = 'Choose a due date.';

    if (Object.keys(nextErrors).length) {
      setErrors(nextErrors);
      return;
    }

    const payload = {
      ...form,
      title: form.title.trim(),
      subject: form.subject.trim(),
      estimatedMinutes: Math.round(minutes),
      notes: form.notes.trim(),
    };

    if (task) {
      updateTask(task.id, payload);
      toast('Task updated.', { tone: 'success' });
    } else {
      addTask(payload);
      toast('Task added to your plan.', { tone: 'success' });
    }
    onClose();
  };

  const subjectColor = form.subject ? getSubjectColor(form.subject) : '#8b5cf6';

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={task ? 'Edit task' : 'New study task'}
      description={
        task
          ? 'Update the details — your analytics adjust automatically.'
          : 'Break work into a focused session you can actually finish.'
      }
      icon={task ? Pencil : ListPlus}
      footer={
        <div className="flex items-center justify-between gap-3">
          <p className="hidden text-[11px] text-slate-500 sm:block">
            Saved automatically on this device
          </p>
          <div className="flex w-full justify-end gap-2 sm:w-auto">
            <Button variant="ghost" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" form="task-form" variant="primary">
              <Check size={16} />
              {task ? 'Save changes' : 'Add task'}
            </Button>
          </div>
        </div>
      }
    >
      <form id="task-form" onSubmit={handleSubmit} className="flex flex-col gap-4">
        <Field label="Task title" htmlFor="task-title" required error={errors.title}>
          <input
            id="task-title"
            className={inputClass}
            value={form.title}
            onChange={(event) => update('title', event.target.value)}
            placeholder="e.g. Solve 10 integration problems"
            autoFocus
            maxLength={120}
          />
        </Field>

        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Subject" htmlFor="task-subject" required error={errors.subject}>
            <div className="relative">
              <span
                className="pointer-events-none absolute left-3 top-1/2 h-2.5 w-2.5 -translate-y-1/2 rounded-full"
                style={{ backgroundColor: subjectColor }}
              />
              <div className="[&_.input]:pl-8">
                <SubjectInput
                  id="task-subject"
                  value={form.subject}
                  onChange={(event) => update('subject', event.target.value)}
                  suggestions={subjectSuggestions}
                />
              </div>
            </div>
          </Field>

          <Field label="Due date" htmlFor="task-due" required error={errors.dueDate}>
            <div className="relative">
              <CalendarDays
                size={15}
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-500"
              />
              <input
                id="task-due"
                type="date"
                className={cn(inputClass, 'pl-9')}
                value={form.dueDate}
                onChange={(event) => update('dueDate', event.target.value)}
              />
            </div>
          </Field>
        </div>

        <Field label="Priority">
          <div className="grid grid-cols-3 gap-2">
            {PRIORITIES.map((priority) => {
              const selected = form.priority === priority.value;
              return (
                <button
                  key={priority.value}
                  type="button"
                  onClick={() => update('priority', priority.value)}
                  className={cn(
                    'flex h-10 items-center justify-center gap-1.5 rounded-xl border text-xs font-semibold transition',
                    selected
                      ? 'text-white'
                      : 'border-white/10 bg-white/[0.03] text-slate-400 hover:border-white/20 hover:text-slate-200'
                  )}
                  style={
                    selected
                      ? {
                          backgroundColor: `${priority.color}1f`,
                          borderColor: `${priority.color}66`,
                          color: priority.color,
                        }
                      : undefined
                  }
                  aria-pressed={selected}
                >
                  <Flag size={13} />
                  {priority.label}
                </button>
              );
            })}
          </div>
        </Field>

        <Field
          label="Estimated time"
          htmlFor="task-minutes"
          required
          error={errors.estimatedMinutes}
          hint="Used for your focus analytics and the AI timetable."
        >
          <div className="relative">
            <Clock3
              size={15}
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-500"
            />
            <input
              id="task-minutes"
              type="number"
              min="5"
              max="600"
              step="5"
              className={cn(inputClass, 'pl-9 pr-16')}
              value={form.estimatedMinutes}
              onChange={(event) => update('estimatedMinutes', event.target.value)}
            />
            <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-xs text-slate-500">
              minutes
            </span>
          </div>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {ESTIMATE_PRESETS.map((minutes) => (
              <button
                key={minutes}
                type="button"
                onClick={() => update('estimatedMinutes', minutes)}
                className={cn(
                  'rounded-lg border px-2.5 py-1 text-[11px] font-medium transition',
                  Number(form.estimatedMinutes) === minutes
                    ? 'border-violet-400/40 bg-violet-500/15 text-violet-200'
                    : 'border-white/10 bg-white/[0.02] text-slate-400 hover:border-white/20 hover:text-slate-200'
                )}
              >
                {minutes}m
              </button>
            ))}
          </div>
        </Field>

        <Field label="Notes" htmlFor="task-notes" hint="Optional — a reminder, page numbers, or a goal.">
          <textarea
            id="task-notes"
            className={cn(inputClass, 'min-h-[76px] resize-y')}
            value={form.notes}
            onChange={(event) => update('notes', event.target.value)}
            placeholder="Anything you want to remember…"
            maxLength={400}
          />
        </Field>
      </form>
    </Modal>
  );
}
