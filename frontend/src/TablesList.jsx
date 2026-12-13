import { useEffect, useState } from 'react'
import { getTables } from './api'

export default function TablesList({ services = [], selectedServices = [] }) {
  const [tables, setTables] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let cancelled = false
    getTables()
      .then((data) => { if (!cancelled) setTables(data) })
      .catch((e) => { if (!cancelled) setError(e.message) })
      .finally(() => { if (!cancelled) setLoading(false) })
    return () => { cancelled = true }
  }, [])

  const allowedNames = new Set(
    services
      .filter((service) => selectedServices.includes(service.code))
      .flatMap((service) => service.tables)
  )
  const visibleTables = allowedNames.size
    ? tables.filter((table) => allowedNames.has(table.name))
    : tables

  return (
    <details className="card tables">
      <summary>
        <strong>Поддерживаемые таблицы</strong>
        {!loading && !error && <span className="muted">{visibleTables.length}</span>}
      </summary>
      <div className="card-body">
        {loading && <p className="muted">Загружаем список…</p>}
        {error && <div className="alert">{error}</div>}
        {!loading && !error && (
          <div className="scroll">
            <table>
              <thead>
                <tr><th>Таблица</th><th>Категория</th><th>Колонок</th><th>Пример файла</th></tr>
              </thead>
              <tbody>
                {visibleTables.map((t) => (
                  <tr key={t.name}>
                    <td className="mono">{t.name}</td>
                    <td>{t.category}</td>
                    <td>{t.columns}</td>
                    <td className="mono muted">{t.files.join(', ')}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </details>
  )
}