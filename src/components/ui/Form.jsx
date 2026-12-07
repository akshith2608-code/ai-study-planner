import { cn } from '../../lib/utils';

export const inputClass =
  'input disabled:cursor-not-allowed disabled:opacity-60';

export function Field({ label, htmlFor, hint, error, required, children, className }) {
  return (
    <div className={cn('flex flex-col gap-1.5', className)}>
      {label && (
        <label
          htmlFor={htmlFor}
          className="flex items-center gap-1 text-xs font-semibold uppercase tracking-wider text-slate-400"
        >
          {label}
          {required && <span className="text-violet-400">*</span>}
        </label>
      )}
      {children}
      {error ? (
        <p className="text-xs text-rose-400" role="alert">
          {error}
        </p>
      ) : (
        hint && <p className="text-[11px] text-slate-500">{hint}</p>
      )}
    </div>
  );
}

export function SubjectInput({ id, value, onChange, suggestions = [], placeholder, autoFocus }) {
  return (
    <>
      <input
        id={id}
        list={`${id}-options`}
        className={inputClass}
        value={value}
        onChange={onChange}
        placeholder={placeholder || 'e.g. Mathematics'}
        autoComplete="off"
        autoFocus={autoFocus}
      />
      <datalist id={`${id}-options`}>
        {suggestions.map((subject) => (
          <option key={subject} value={subject} />
        ))}
      </datalist>
    </>
  );
}
