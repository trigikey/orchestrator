import { useState } from 'react'
import { getResults } from './api'
import { Summary, FileCard } from './Results'

// createdAt приходит в ISO-8601 (UTC) — показываем в локальном времени
const formatTime = (iso) =>
  new Date(iso).toLocaleString('ru-RU', { dateStyle: 'medium', timeStyle: 'medium' })

export default function SavedResults() {
  const [date, setDate] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [data, setData] = useState(null) // { reportDate, runs }

  async function load() {
    if (!date) return
    setLoading(true)
    setError('')
    try {
      setData(await getResults(date))
    } catch (e) {
      setData(null)
      setError(e.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <section className="saved">
      <h2>Сохранённые результаты</h2>

      <div className="date-field">
        <span>Дата отчёта</span>
        <input type="date" value={date} onChange={(e) => setDate(e.target.value)} disabled={loading} />
        <button className="btn" onClick={load} disabled={!date || loading}>
          {loading ? 'Загружаем…' : 'Показать'}
        </button>
      </div>

      {error && <div className="alert">{error}</div>}

      {data && data.runs.length === 0 && (
        <p className="muted">За {data.reportDate} сохранённых проверок нет.</p>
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