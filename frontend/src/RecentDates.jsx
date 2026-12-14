import { formatReportDate } from './date'

export default function RecentDates({ dates, selected, onSelect, disabled = false }) {
  if (!dates.length) return null

  return (
    <div className="recent-dates">
      <span className="muted small">Последние выгрузки:</span>
      {dates.map((date) => (
        <button
          key={date}
          type="button"
          className={`date-chip ${date === selected ? 'active' : ''}`}
          onClick={() => onSelect(date)}
          disabled={disabled}
          title={date}
        >
          {formatReportDate(date)}
        </button>
      ))}
    </div>
  )
}
