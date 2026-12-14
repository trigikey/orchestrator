import { useEffect, useRef, useState } from 'react'
import { getRecentDates, getServices, validateFiles } from './api'
import TablesList from './TablesList'
import SavedResults from './SavedResults'
import RecentDates from './RecentDates'
import { localTodayIso } from './date'
import { Summary, FileCard } from './Results'
import './App.css'

export default function App() {
  const inputRef = useRef(null)
  const [dragging, setDragging] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [result, setResult] = useState(null)
  const [reportDate, setReportDate] = useState('')
  const [services, setServices] = useState([])
  const [selectedServices, setSelectedServices] = useState([])
  const [servicesLoading, setServicesLoading] = useState(true)
  const [servicesError, setServicesError] = useState('')
  const [recentDates, setRecentDates] = useState([])
  const today = localTodayIso()
  const visibleRecentDates = recentDates.filter((date) => date <= today)
  const canUpload = selectedServices.length > 0 && Boolean(reportDate) && !loading

  useEffect(() => {
    let cancelled = false
    getServices()
      .then((data) => { if (!cancelled) setServices(data) })
      .catch((e) => { if (!cancelled) setServicesError(e.message) })
      .finally(() => { if (!cancelled) setServicesLoading(false) })
    getRecentDates()
      .then((data) => { if (!cancelled) setRecentDates(data) })
      .catch(() => { /* даты не критичны для загрузки */ })
    return () => { cancelled = true }
  }, [])

  function toggleService(code) {
    setSelectedServices((current) => (
      current.includes(code)
        ? current.filter((item) => item !== code)
        : [...current, code]
    ))
  }

  async function run(fileList) {
    const files = [...fileList]
    if (!files.length || !reportDate || !selectedServices.length) return
    setLoading(true)
    setError('')
    try {
      setResult(await validateFiles(files, reportDate, selectedServices))
      try {
        setRecentDates(await getRecentDates())
      } catch {
      }
    } catch (e) {
      setResult(null)
      setError(e.message)
    } finally {
      setLoading(false)
    }
  }

  const dropTitle = loading
    ? 'Проверяем…'
    : !selectedServices.length
      ? 'Выберите сервисы'
      : !reportDate
        ? 'Выберите дату отчёта'
        : 'Перетащите .xlsx сюда'

  return (
    <main className="page">
      <header>
        <h1>Оркестратор</h1>
        <p className="muted">Перетащите таблицы .xlsx и найденные ошибки появятся ниже</p>
      </header>

      <section className="services">
        <h2>Сервисы</h2>
        <p className="muted small">Выберите один или оба сервиса для проверки</p>

        {servicesLoading && <p className="muted">Загружаем список проверок…</p>}
        {servicesError && <div className="alert">{servicesError}</div>}

        {!servicesLoading && !servicesError && (
          <>
            <div className="service-list">
              {services.map((service) => {
                const checked = selectedServices.includes(service.code)
                return (
                  <label key={service.code} className={`service ${checked ? 'selected' : ''}`}>
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleService(service.code)}
                      disabled={loading}
                    />
                    <span className="service-text">
                      <strong>{service.name}</strong>
                      <span className="muted small">Таблиц: {service.tables.length}</span>
                    </span>
                  </label>
                )
              })}
            </div>
            <p className="muted small">
              Обрабатываются только таблицы выбранных сервисов, остальные файлы игнорируются.
            </p>
          </>
        )}
      </section>

      <label className="date-field">
        <span>Дата отчёта</span>
        <input
          type="date"
          value={reportDate}
          max={today}
          onChange={(e) => {
            const value = e.target.value
            if (value && value > today) return
            setReportDate(value)
          }}
          disabled={loading}
          required
        />
        {!reportDate && (
          <span className="muted small">
            {selectedServices.length
              ? 'Выберите дату отчёта'
              : 'Сначала выберите сервисы'}
          </span>
        )}
      </label>

      <RecentDates
        dates={visibleRecentDates}
        selected={reportDate}
        onSelect={setReportDate}
        disabled={loading}
      />

      <div
        className={`drop ${dragging ? 'drag' : ''} ${loading ? 'busy' : ''} ${!canUpload ? 'disabled' : ''}`}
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
        <strong>{dropTitle}</strong>
        <span className="muted">
          {loading
            ? 'Это может занять время для больших файлов'
            : canUpload
              ? 'или нажмите, чтобы выбрать файлы'
              : 'загрузка файлов пока недоступна'}
        </span>
      </div>

      {error && <div className="alert">{error}</div>}

      <TablesList services={services} selectedServices={selectedServices} />
      <SavedResults recentDates={visibleRecentDates} />

      {result && (
        <section className="results">
          <Summary summary={result.summary} />
          {result.files.map((f, i) => <FileCard key={`${f.fileName}-${i}`} file={f} />)}
        </section>
      )}
    </main>
  )
}
