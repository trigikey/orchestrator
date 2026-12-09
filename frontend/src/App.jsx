import { useRef, useState } from 'react'
import { validateFiles } from './api'
import TablesList from './TablesList'
import SavedResults from './SavedResults'
import { Summary, FileCard } from './Results'
import './App.css'

export default function App() {
  const inputRef = useRef(null)
  const [dragging, setDragging] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [result, setResult] = useState(null)
  const [reportDate, setReportDate] = useState('') 
  const canUpload = Boolean(reportDate) && !loading

  async function run(fileList) {
    const files = [...fileList]
    if (!files.length || !reportDate) return
    setLoading(true)
    setError('')
    try {
      setResult(await validateFiles(files, reportDate))
    } catch (e) {
      setResult(null)
      setError(e.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="page">
      <header>
        <h1>Оркестратор</h1>
        <p className="muted">Перетащите таблицы .xlsx и найденные ошибки появятся ниже</p>
      </header>

      <label className="date-field">
        <span>Дата отчёта</span>
        <input
          type="date"
          value={reportDate}
          onChange={(e) => setReportDate(e.target.value)}
          disabled={loading}
          required
        />
        {!reportDate && <span className="muted small">Сначала выберите дату - после этого можно загружать файлы</span>}
      </label>

      <div
        className={`drop ${dragging ? 'drag' : ''} ${loading ? 'busy' : ''} ${!reportDate ? 'disabled' : ''}`}
        onClick={() => canUpload && inputRef.current.click()}
        onDragOver={(e) => { e.preventDefault(); setDragging(true) }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => { e.preventDefault(); setDragging(false); if (canUpload) run(e.dataTransfer.files) }}
      >
        <input
          ref={inputRef}
          type="file"
          multiple
          accept=".xlsx,.xls"
          hidden
          onChange={(e) => { run(e.target.files); e.target.value = '' }}
        />
        <strong>{loading ? 'Проверяем…' : reportDate ? 'Перетащите .xlsx сюда' : 'Выберите дату отчёта'}</strong>
        <span className="muted">
          {loading
            ? 'Это может занять время для больших файлов'
            : reportDate ? 'или нажмите, чтобы выбрать файлы' : 'загрузка файлов пока недоступна'}
        </span>
      </div>

      {error && <div className="alert">{error}</div>}

      <TablesList />
      <SavedResults />

      {result && (
        <section className="results">
          <Summary summary={result.summary} />
          {result.files.map((f, i) => <FileCard key={`${f.fileName}-${i}`} file={f} />)}
        </section>
      )}
    </main>
  )
}