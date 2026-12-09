const STATUS = {
  OK: { label: 'Ошибок нет', cls: 'ok' },
  ERRORS: { label: 'Есть ошибки', cls: 'err' },
  UNRECOGNIZED: { label: 'Не распознан', cls: 'warn' },
  FAILED: { label: 'Не прочитан', cls: 'fail' },
}

export const fmt = (n) => Number(n).toLocaleString('ru-RU')

export function Summary({ summary }) {
  const items = [
    ['Файлов', summary.tables, ''],
    ['Без ошибок', summary.ok, 'ok'],
    ['С ошибками', summary.withErrors, 'err'],
    ['Не распознано', summary.unrecognized, 'warn'],
    ['Не прочитано', summary.failed, 'fail'],
    ['Всего ошибок', summary.totalIssues, 'err'],
  ]
  return (
    <div className="summary">
      {items.map(([label, value, cls]) => (
        <div key={label} className={`stat ${value > 0 ? cls : ''}`}>
          <b>{fmt(value)}</b>
          <span>{label}</span>
        </div>
      ))}
    </div>
  )
}

function ColumnReport({ report }) {
  const hidden = report.errorCount - report.issues.length
  return (
    <div className="column">
      <div className="column-head">
        <code>{report.column}</code>
        <span className="muted">
          ошибок: {fmt(report.errorCount)} · проверено строк: {fmt(report.checked)}
        </span>
      </div>
      <p className="rule">Правило: {report.rule}</p>
      <div className="scroll">
        <table>
          <thead>
            <tr><th>Строка</th><th>Значение</th><th>Причина</th></tr>
          </thead>
          <tbody>
            {report.issues.map((issue, i) => (
              <tr key={i}>
                <td>{issue.row > 0 ? issue.row : '—'}</td>
                <td className="mono">{issue.value || <span className="muted">пусто</span>}</td>
                <td>{issue.message}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {hidden > 0 && <p className="muted small">Показаны первые {report.issues.length}, ещё {fmt(hidden)} не показаны.</p>}
    </div>
  )
}

export function FileCard({ file }) {
  const status = STATUS[file.status] ?? STATUS.FAILED
  return (
    <details className="card" open={file.status === 'ERRORS'}>
      <summary>
        <span className={`badge ${status.cls}`}>{status.label}</span>
        <span className="file-name">{file.fileName}</span>
        {file.recognized && <span className="muted">{file.table}</span>}
      </summary>
      <div className="card-body">
        <p>{file.message}</p>
        {file.recognized && (
          <p className="muted small">
            Строк: {fmt(file.rows)} · колонок в схеме: {fmt(file.columns)} · ошибок: {fmt(file.errorCount)} в колонках: {fmt(file.columnsWithErrors)}
          </p>
        )}
        {file.warnings.length > 0 && (
          <ul className="warnings">
            {file.warnings.map((w, i) => <li key={i}>{w}</li>)}
          </ul>
        )}
        {file.columnReports.map((r) => <ColumnReport key={r.column} report={r} />)}
      </div>
    </details>
  )
}