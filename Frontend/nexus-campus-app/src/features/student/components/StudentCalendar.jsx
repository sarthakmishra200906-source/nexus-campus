import { useState } from 'react'
import { workspaceStyles } from '../../../shared/theme.js'

const weekdays = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']

function sameDate(first, second) {
  return first.getFullYear() === second.getFullYear()
    && first.getMonth() === second.getMonth()
    && first.getDate() === second.getDate()
}

export default function StudentCalendar({ selectedDate, today, onSelectDate, onClose }) {
  const [visibleMonth, setVisibleMonth] = useState(
    () => new Date(selectedDate.getFullYear(), selectedDate.getMonth(), 1),
  )
  const monthLabel = visibleMonth.toLocaleDateString('en', { month: 'long', year: 'numeric' })
  // Convert JavaScript's Sunday-first weekday index to the Monday-first grid.
  const firstWeekday = (new Date(visibleMonth.getFullYear(), visibleMonth.getMonth(), 1).getDay() + 6) % 7
  const daysInMonth = new Date(visibleMonth.getFullYear(), visibleMonth.getMonth() + 1, 0).getDate()
  const cellCount = Math.ceil((firstWeekday + daysInMonth) / 7) * 7

  function moveMonth(offset) {
    setVisibleMonth((month) => new Date(month.getFullYear(), month.getMonth() + offset, 1))
  }

  return (
    <section
      id="student-calendar"
      role="dialog"
      aria-label="Choose a date"
      className={`absolute right-0 top-full z-30 mt-3 w-[min(21rem,calc(100vw-2rem))] rounded-2xl p-4 shadow-xl ${workspaceStyles.surface}`}
    >
      <header className="mb-4 flex items-center justify-between">
        <button
          type="button"
          aria-label="Previous month"
          onClick={() => moveMonth(-1)}
          className={`grid size-9 place-items-center rounded-lg ${workspaceStyles.secondaryButton}`}
        >
          <svg aria-hidden="true" viewBox="0 0 20 20" className="size-4" fill="none">
            <path d="m12.5 4.5-5 5.5 5 5.5" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.7" />
          </svg>
        </button>
        <h2 className="font-semibold">{monthLabel}</h2>
        <button
          type="button"
          aria-label="Next month"
          onClick={() => moveMonth(1)}
          className={`grid size-9 place-items-center rounded-lg ${workspaceStyles.secondaryButton}`}
        >
          <svg aria-hidden="true" viewBox="0 0 20 20" className="size-4" fill="none">
            <path d="m7.5 4.5 5 5.5-5 5.5" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.7" />
          </svg>
        </button>
      </header>

      <div className="grid grid-cols-7 text-center">
        {weekdays.map((weekday) => (
          <span key={weekday} className={`py-2 text-xs font-semibold ${workspaceStyles.textMuted}`}>
            {weekday}
          </span>
        ))}
        {Array.from({ length: cellCount }, (_, index) => {
          const day = index - firstWeekday + 1
          if (day < 1 || day > daysInMonth) {
            return <span key={`empty-${index}`} aria-hidden="true" className="m-1 size-9" />
          }

          const date = new Date(visibleMonth.getFullYear(), visibleMonth.getMonth(), day)
          const isSelected = sameDate(date, selectedDate)
          const isToday = sameDate(date, today)

          return (
            <button
              key={date.toISOString()}
              type="button"
              aria-pressed={isSelected}
              aria-current={isToday ? 'date' : undefined}
              onClick={() => {
                onSelectDate(date)
                onClose()
              }}
              className={`m-1 grid size-9 place-items-center rounded-full text-sm transition ${
                isSelected
                  ? workspaceStyles.primaryButton
                  : isToday
                    ? `border ${workspaceStyles.border} ${workspaceStyles.textAccent}`
                    : 'hover:bg-soft'
              }`}
            >
              {day}
            </button>
          )
        })}
      </div>
    </section>
  )
}
