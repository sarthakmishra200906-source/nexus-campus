import { useId } from 'react'

const inputClasses = 'w-full rounded-xl border bg-transparent px-4 py-3 pr-16 text-sm outline-none transition placeholder:text-slate-400 focus:ring-2 focus:ring-indigo-500/30'

export default function PasswordField({
  label,
  value,
  onChange,
  visible,
  onToggle,
  autoComplete,
  theme,
}) {
  const inputId = useId()

  return (
    <div>
      <label htmlFor={inputId} className={`block text-sm font-medium ${theme.textStrong}`}>
        {label}
      </label>
      <span className="relative mt-2 block">
        <input
          id={inputId}
          className={`${inputClasses} ${theme.border} ${theme.textStrong}`}
          type={visible ? 'text' : 'password'}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          autoComplete={autoComplete}
          required
        />
        <button
          type="button"
          aria-label={`${visible ? 'Hide' : 'Show'} ${label.toLowerCase()}`}
          aria-pressed={visible}
          onClick={onToggle}
          className={`absolute inset-y-0 right-3 text-xs font-semibold ${theme.accentStrong}`}
        >
          {visible ? 'Hide' : 'Show'}
        </button>
      </span>
    </div>
  )
}
