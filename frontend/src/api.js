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

// GET /api/services — два бизнес-сервиса и их таблицы
export async function getServices() {
  let response
  try {
    response = await fetch('/api/services')
  } catch {
    throw new Error(NO_CONNECTION)
  }

  if (!response.ok) {
    throw new Error(`Не удалось загрузить список проверок: HTTP ${response.status}`)
  }
  return response.json()
}

// POST /api/validate — дата отчёта, выбранные сервисы и один или несколько XLSX в части "files"
export async function validateFiles(files, reportDate, services) {
  const form = new FormData()
  form.append('reportDate', reportDate)
  services.forEach((code) => form.append('services', code))
  files.forEach((file) => form.append('files', file))

  let response
  try {
    response = await fetch('/api/validate', { method: 'POST', body: form })
  } catch {
    throw new Error(NO_CONNECTION)
  }

  if (!response.ok) {
    let message = HTTP_ERRORS[response.status] ?? `Ошибка сервера: HTTP ${response.status}`
    if (response.status === 400) {
      try {
        const body = await response.json()
        if (body.message) message = body.message
      } catch {
        // оставляем общий текст
      }
    }
    throw new Error(message)
  }
  return response.json()
}

// GET /api/results/dates — даты последних выгрузок
export async function getRecentDates() {
  let response
  try {
    response = await fetch('/api/results/dates')
  } catch {
    throw new Error(NO_CONNECTION)
  }

  if (!response.ok) {
    throw new Error(`Не удалось загрузить даты выгрузок: HTTP ${response.status}`)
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