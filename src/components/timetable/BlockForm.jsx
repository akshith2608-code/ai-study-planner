import { useEffect, useMemo, useState } from 'react';
import { CalendarPlus, Check, Clock3 } from 'lucide-react';
import Modal from '../ui/Modal';
import Button from '../ui/Button';
import { Field, inputClass, SubjectInput } from '../ui/Form';
import { useStudy } from '../../lib/store';
import { useToast } from '../ui/Toast';
import {
  BLOCK_TYPES,
  getSubjectColor,
  SUBJECT_SUGGESTIONS,
} from '../../lib/constants';
import { DAY_NAMES, mondayIndex } from '../../lib/date';
import { cn, formatMinutes } from '../../lib/utils';

function defaultForm(day) {
  return {
    title: '',
    subject: '',
    day,
    start: '16:00',
    end: '17:00',
    type: 'focus',
  };
}

export default function BlockForm({ open, block, defaultDay, onClose }) {
  const { state, addBlock, updateBlock } = useStudy();
  const toast = useToast();
  const [form, setForm] = useState(() => defaultForm(defaultDay ?? mondayIndex()));
  const [errors, setErrors] = useState({});

  const subjects = useMemo(() => {
    const fromTasks = state.tasks.map((task) => task.subject).filter(Boolean);
    return [...new Set([...SUBJECT_SUGGESTIONS, ...fromTasks])].sort();
  }, [state.tasks]);

  const selectedDay =
    typeof form.day === 'number' && form.day >= 0 && form.day < 7 ? form.day : 0;

  useEffect(() => {
    if (!open) return;
    setErrors({});
    if (block) {
      setForm({
        title: block.title || '',
        subject: block.subject || '',
        day: block.day ?? defaultDay ?? 0,
        start: block.start || '16:00',
        end: block.end || '17:00',
        type: block.type || 'focus',
      });
    } else {
      setForm(defaultForm(defaultDay ?? mondayIndex()));
    }
  }, [open, block, defaultDay]);

  const update = (key, value) => {
    setForm((current) => ({ ...current, [key]: value }));
    if (errors[key]) setErrors((current) => ({ ...current, [key]: undefined }));
  };

  const duration = useMemo(() => {
    const start = form.start ? Number(form.start.slice(0, 2)) * 60 + Number(form.start.slice(3, 5)) : 0;
    const end = form.end ? Number(form.end.slice(0, 2)) * 60 + Number(form.end.slice(3, 5)) : 0;
    return end - start;
  }, [form.start, form.end]);

  const handleSubmit = (event) => {
    event.preventDefault();
    const nextErrors = {};
    if (!form.title.trim()) nextErrors.title = 'Add a session title.';
    if (!form.subject.trim()) nextErrors.subject = 'Pick a subject.';
    if (!form.start || !form.end) nextErrors.time = 'Set a start and end time.';
    else if (duration <= 0) nextErrors.time = 'End time must be after the start time.';
    else if (duration > 8 * 60) nextErrors.time = 'Keep sessions under 8 hours.';

    if (Object.keys(nextErrors).length) {
      setErrors(nextErrors);
      return;
    }

    const payload = {
      ...form,
      title: form.title.trim(),
      subject: form.subject.trim(),
      day: Number(form.day),
    };

    if (block) {
      updateBlock(block.id, payload);
      toast('Timetable session updated.', { tone: 'success' });
    } else {
      addBlock(payload);
      toast('Session added to your timetable.', { tone: 'success' });
    }
    onClose();
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={block ? 'Edit study session' : 'Add study session'}
      description="Block out focused time in your week — your planner and analytics stay in sync."
      icon={CalendarPlus}
      footer={
        <div className="flex items-center justify-between gap-3">
          <span className="hidden text-[11px] text-slate-500 sm:flex sm:items-center sm:gap-1.5">
            <Clock3 size={12} />
            {duration > 0 ? `${formatMinutes(duration)} session` : 'Set a time range'}
          </span>
          <div className="flex w-full justify-end gap-2 sm:w-auto">
            <Button variant="ghost" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" form="block-form" variant="primary">
              <Check size={16} />
              {block ? 'Save changes' : 'Add session'}
            </Button>
          </div>
        </div>
      }
    >
      <form id="block-form" onSubmit={handleSubmit} className="flex flex-col gap-4">
        <Field label="Session title" htmlFor="block-title" required error={errors.title}>
          <input
            id="block-title"
            className={inputClass}
            value={form.title}
            onChange={(event) => update('title', event.target.value)}
            placeholder="e.g. Calculus problem practice"
            autoFocus
            maxLength={120}
          />
        </Field>

        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Subject" htmlFor="block-subject" required error={errors.subject}>
            <div className="relative">
              <span
                className="pointer-events-none absolute left-3 top-1/2 h-2.5 w-2.5 -translate-y-1/2 rounded-full"
                style={{
                  backgroundColor: form.subject ? getSubjectColor(form.subject) : '#8b5cf6',
                }}
              />
              <div className="[&_.input]:pl-8">
                <SubjectInput
                  id="block-subject"
                  value={form.subject}
                  onChange={(event) => update('subject', event.target.value)}
                  suggestions={subjects}
                />
              </div>
            </div>
          </Field>

          <Field label="Day" htmlFor="block-day" required>
            <select
              id="block-day"
              className={inputClass}
              value={form.day}
              onChange={(event) => update('day', Number(event.target.value))}
            >
              {DAY_NAMES.map((day, index) => (
                <option key={day} value={index}>
                  {day}
                  {index === mondayIndex() ? ' (today)' : ''}
                </option>
              ))}
            </select>
          </Field>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <Field label="Start time" htmlFor="block-start" required>
            <input
              id="block-start"
              type="time"
              className={inputClass}
              value={form.start}
              onChange={(event) => update('start', event.target.value)}
            />
          </Field>
          <Field label="End time" htmlFor="block-end" required error={errors.time}>
            <input
              id="block-end"
              type="time"
              className={inputClass}
              value={form.end}
              onChange={(event) => update('end', event.target.value)}
            />
          </Field>
        </div>

        <Field label="Session type">
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {BLOCK_TYPES.map((type) => {
              const selected = form.type === type.value;
              return (
                <button
                  key={type.value}
                  type="button"
                  onClick={() => update('type', type.value)}
                  aria-pressed={selected}
                  className={cn(
                    'flex h-9 items-center justify-center gap-1.5 rounded-lg border text-xs font-semibold transition',
                    selected
                      ? 'text-white'
                      : 'border-white/10 bg-white/[0.03] text-slate-400 hover:border-white/20 hover:text-slate-200'
                  )}
                  style={
                    selected
                      ? {
                          backgroundColor: `${type.color}1f`,
                          borderColor: `${type.color}55`,
                          color: type.color,
                        }
                      : undefined
                  }
                >
                  <span
                    className="h-1.5 w-1.5 rounded-full"
                    style={{ backgroundColor: type.color }}
                  />
                  {type.label}
                </button>
              );
            })}
          </div>
        </Field>

        <p className="rounded-xl border border-white/[0.07] bg-white/[0.025] px-3.5 py-2.5 text-[11px] leading-relaxed text-slate-500">
          Tip: 45–50 minute focus blocks with short breaks work well. The AI planner places
          sessions in free evening slots automatically.
        </p>
      </form>
    </Modal>
  );
}
