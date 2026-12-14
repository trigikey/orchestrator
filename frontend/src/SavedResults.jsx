import { useState } from 'react'
import { getResults } from './api'
import RecentDates from './RecentDates'
import { localTodayIso } from './date'
import { Summary, FileCard } from './Results'

// createdAt приходит в ISO-8601 (UTC) — показываем в локальном времени
const formatTime = (iso) =>
  new Date(iso).toLocaleString('ru-RU', { dateStyle: 'medium', timeStyle: 'medium' })

export default function SavedResults({ recentDates = [] }) {
  const [date, setDate] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [data, setData] = useState(null) // { reportDate, runs }
  const today = localTodayIso()

  async function load(value = date) {
    if (!value) return
    setLoading(true)
    setError('')
    try {
      setData(await getResults(value))
    } catch (e) {
      setData(null)
      setError(e.message)
    } finally {
      setLoading(false)
    }
  }

  function selectDate(value) {
    setDate(value)
    load(value)
  }

  return (
    <section className="saved">
      <h2>Сохранённые процессы</h2>

      <div className="date-field">
        <span>Дата отчёта</span>
        <input
          type="date"
          value={date}
          max={today}
          onChange={(e) => {
            const value = e.target.value
            if (value && value > today) return
            setDate(value)
          }}
          disabled={loading}
        />
        <button className="btn" onClick={() => load(date)} disabled={!date || loading}>
          {loading ? 'Загружаем…' : 'Показать'}
        </button>
      </div>

      <RecentDates
        dates={recentDates}
        selected={date}
        onSelect={selectDate}
        disabled={loading}
      />

      {error && <div className="alert">{error}</div>}

      {data && data.runs.length === 0 && (
        <p className="muted">За {data.reportDate} сохранённых процессов нет.</p>
      )}

      {data && data.runs.map((run, i) => (
        <details className="card" key={run.createdAt} open={i === 0}>
          <summary>
            <strong>Запуск от {formatTime(run.createdAt)}</strong>
            <span className="muted">
              файлов: {run.summary.tables} · ошибок: {run.summary.totalIssues}
            </span>
          </summary>
          <div className="card-body">
            <Summary summary={run.summary} />
            {run.files.map((f, j) => <FileCard key={`${f.fileName}-${j}`} file={f} />)}
          </div>
        </details>
      ))}
    </section>
  )
}