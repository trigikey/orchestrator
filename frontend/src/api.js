const HTTP_ERRORS = {
  400: 'Сервер отклонил запрос: проверьте дату отчёта и что выбран хотя бы один непустой файл.',
  413: 'Файл больше 50 МБ или суммарный размер больше 500 МБ.',
  415: 'Сервер ожидает multipart/form-data.',
  500: 'Ошибка на сервере (не удалось сохранить или прочитать результаты в БД).',
}

const NO_CONNECTION =
  'Не удалось связаться с сервером. Проверьте, что backend запущен на http://localhost:8080.'

// GET /api/tables — справочник поддерживаемых таблиц
export async function getTables() {
  let response
  try {
    response = await fetch('/api/tables')
  } catch {
    throw new Error(NO_CONNECTION)
  }

  if (!response.ok) {
    throw new Error(`Не удалось загрузить список таблиц: HTTP ${response.status}`)
  }
  return response.json()
}

// POST /api/validate — дата отчёта (reportDate, YYYY-MM-DD) + один или несколько XLSX в части "files"
export async function validateFiles(files, reportDate) {
  const form = new FormData()
  form.append('reportDate', reportDate)
  files.forEach((file) => form.append('files', file))

  let response
  try {
    response = await fetch('/api/validate', { method: 'POST', body: form })
  } catch {
    throw new Error(NO_CONNECTION)
  }

  if (!response.ok) {
    throw new Error(HTTP_ERRORS[response.status] ?? `Ошибка сервера: HTTP ${response.status}`)
  }
  return response.json()
}

// GET /api/results?reportDate=YYYY-MM-DD — сохранённые результаты проверок за дату
export async function getResults(reportDate) {
  let response
  try {
    response = await fetch(`/api/results?reportDate=${encodeURIComponent(reportDate)}`)
  } catch {
    throw new Error(NO_CONNECTION)
  }

  if (!response.ok) {
    const text = response.status === 400
      ? 'Сервер отклонил запрос: проверьте, что дата выбрана корректно.'
      : HTTP_ERRORS[response.status] ?? `Ошибка сервера: HTTP ${response.status}`
    throw new Error(text)
  }
  return response.json()
}