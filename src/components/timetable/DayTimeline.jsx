import { useState } from 'react';
import { CalendarPlus, Clock3, Pencil, Sparkles, Trash2 } from 'lucide-react';
import { addDays, blockDuration, DAY_NAMES, formatDateMedium, formatTime, mondayIndex, toISODate } from '../../lib/date';
import { BLOCK_TYPE_MAP, getSubjectColor } from '../../lib/constants';
import { cn, formatMinutes } from '../../lib/utils';
import { useStudy } from '../../lib/store';
import { useToast } from '../ui/Toast';
import Button from '../ui/Button';
import ConfirmDialog from '../ui/ConfirmDialog';
import EmptyState from '../ui/EmptyState';

function SessionRow({ block, onEdit, isLast }) {
  const { deleteBlock } = useStudy();
  const toast = useToast();
  const [confirmOpen, setConfirmOpen] = useState(false);
  const color = getSubjectColor(block.subject);
  const type = BLOCK_TYPE_MAP[block.type] || BLOCK_TYPE_MAP.focus;
  const duration = blockDuration(block);

  const handleDelete = () => {
    deleteBlock(block.id);
    toast('Session removed from your timetable.', { tone: 'info' });
  };

  return (
    <div className="flex gap-2.5 sm:gap-4">
      <div className="w-16 shrink-0 pt-2.5 text-right sm:w-20">
        <p className="whitespace-nowrap text-[10.5px] font-bold text-slate-200 sm:text-[11px]">
          {formatTime(block.start)}
        </p>
        <p className="mt-0.5 whitespace-nowrap text-[10px] text-slate-500">{formatMinutes(duration)}</p>
      </div>

      <div className="flex flex-col items-center pt-3.5">
        <span
          className="h-2.5 w-2.5 shrink-0 rounded-full ring-4 ring-[#05070f]"
          style={{ backgroundColor: color }}
        />
        {!isLast && <span className="mt-1 w-px flex-1 bg-white/[0.08]" />}
      </div>

      <div
        className="mb-3 min-w-0 flex-1 rounded-xl border border-white/[0.07] bg-white/[0.025] p-3.5 transition hover:border-white/[0.14] hover:bg-white/[0.04]"
        style={{ borderLeft: `3px solid ${color}` }}
      >
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-1.5">
              <h3 className="text-[13.5px] font-semibold leading-snug text-slate-100">
                {block.title}
              </h3>
              {block.generated && (
                <span className="inline-flex items-center gap-1 rounded-md bg-violet-500/15 px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wide text-violet-300">
                  <Sparkles size={9} />
                  AI
                </span>
              )}
            </div>
            <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-[11px]">
              <span className="inline-flex items-center gap-1.5 font-medium text-slate-300">
                <span
                  className="h-1.5 w-1.5 rounded-full"
                  style={{ backgroundColor: color }}
                />
                {block.subject}
              </span>
              <span
                className="rounded-md px-1.5 py-0.5 font-semibold"
                style={{ color: type.color, backgroundColor: `${type.color}14` }}
              >
                {type.label}
              </span>
              <span className="inline-flex items-center gap-1 text-slate-500">
                <Clock3 size={11} />
                {formatTime(block.start)} – {formatTime(block.end)}
              </span>
            </div>
          </div>
          <div className="flex shrink-0 items-center gap-0.5">
            <button
              type="button"
              onClick={() => onEdit(block)}
              aria-label={`Edit ${block.title}`}
              className="flex h-7 w-7 items-center justify-center rounded-lg text-slate-500 transition hover:bg-white/[0.08] hover:text-violet-300"
            >
              <Pencil size={13} />
            </button>
            <button
              type="button"
              onClick={() => setConfirmOpen(true)}
              aria-label={`Delete ${block.title}`}
              className="flex h-7 w-7 items-center justify-center rounded-lg text-slate-500 transition hover:bg-rose-500/10 hover:text-rose-300"
            >
              <Trash2 size={13} />
            </button>
          </div>
        </div>
      </div>

      <ConfirmDialog
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        onConfirm={handleDelete}
        title="Remove this session?"
        message={`"${block.title}" will be removed from your timetable. Tasks and analytics are not affected.`}
        confirmLabel="Remove session"
      />
    </div>
  );
}

export default function DayTimeline({ dayIndex, blocks, onAdd, onEdit }) {
  const todayIdx = mondayIndex();
  const weekStart = addDays(new Date(), -todayIdx);
  const date = addDays(weekStart, dayIndex);
  const dateISO = toISODate(date);
  const sorted = [...blocks].sort((a, b) => a.start.localeCompare(b.start));
  const totalMinutes = sorted.reduce((sum, block) => sum + blockDuration(block), 0);

  return (
    <div className="card overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.06] px-5 py-4">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-[15px] font-semibold text-white">{DAY_NAMES[dayIndex]}</h2>
            {dayIndex === todayIdx && (
              <span className="rounded-md bg-violet-500/15 px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wide text-violet-300">
                Today
              </span>
            )}
          </div>
          <p className="mt-0.5 text-[11px] text-slate-500">
            {formatDateMedium(dateISO)} · {sorted.length} session{sorted.length === 1 ? '' : 's'} ·{' '}
            {formatMinutes(totalMinutes)} planned
          </p>
        </div>
        <Button size="sm" variant="soft" onClick={() => onAdd(dayIndex)}>
          <CalendarPlus size={14} />
          Add session
        </Button>
      </div>

      <div className="p-4 sm:p-5">
        {sorted.length === 0 ? (
          <EmptyState
            icon={CalendarPlus}
            title="A clear day — for now"
            description="Add a focus block or let the AI planner fill your evening with study sessions."
            action={
              <Button size="sm" variant="soft" onClick={() => onAdd(dayIndex)}>
                <CalendarPlus size={14} />
                Add first session
              </Button>
            }
            className="border-0 bg-transparent py-10"
          />
        ) : (
          <div>
            {sorted.map((block, index) => (
              <SessionRow
                key={block.id}
                block={block}
                onEdit={onEdit}
                isLast={index === sorted.length - 1}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
