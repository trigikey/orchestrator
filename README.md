# Orchestrator - проверка XLSX-выгрузок

Учебный проект: MVP-компонент оркестратора для двух бизнес-сервисов расчета рыночных рисков.

Приложение принимает XLSX-выгрузки, определяет тип таблицы по имени файла, проверяет ячейки по правилам колонок, показывает отчет в браузере и сохраняет историю проверок в PostgreSQL.

Репозиторий: <https://github.com/trigikey/orchestrator>

## Что умеет

- Выбор одного или двух бизнес-сервисов:
  - `BROKER_RISK_INTERNAL_METHODOLOGY` - расчет рыночных рисков брокерского бизнеса по внутренней методологии;
  - `TRADING_BOOK_INTERNAL_MODELS` - расчет рыночного риска торговой книги по внутренним моделям.
- Загрузка нескольких XLSX/XLS-файлов.
- Определение таблицы по префиксу имени файла.
- Поиск шапки в первых 25 строках первого листа.
- Проверка 17 таблиц.
- Отчет по файлам, колонкам и строкам с примерами ошибок.
- Сохранение результатов в PostgreSQL и просмотр истории по дате отчета.
- Веб-интерфейс на React и простая встроенная страница Spring Boot.
- Swagger UI для работы с API.

Приложение не считает рыночный риск. Оно проверяет качество входных данных перед расчетом.

## Технологии

| Часть | Стек |
| --- | --- |
| Backend | Java 25, Spring Boot 4.1.2, Spring Web MVC, Spring Data JPA, PostgreSQL, Apache POI 5.4.1 |
| Frontend | React 19, Vite 8, oxlint, CSS |
| Документация API | springdoc-openapi, Swagger UI |
| Сборка | Maven Wrapper |

## Быстрый старт

Нужны:

- JDK 25;
- PostgreSQL на `localhost:5432`;
- Node.js 20.19+ или 22.12+ для React-приложения.

По умолчанию используются база `postgres`, пользователь `postgres`. Настройки лежат в `src/main/resources/application.yaml`.

### 1. Запустить backend

```powershell
.\mvnw.cmd spring-boot:run
```

Backend: `http://localhost:8080`.

Проверка:

```powershell
curl.exe http://localhost:8080/api/health
```

Ответ: `{"status":"ok"}`.

### 2. Запустить frontend

```powershell
cd frontend
npm install
npm run dev
```

Frontend: `http://localhost:5173`. Запросы `/api` проксируются на backend.

### 3. Открыть интерфейс

- `http://localhost:5173` - React-приложение;
- `http://localhost:8080/` - простая встроенная страница;
- `http://localhost:8080/swagger-ui.html` - Swagger UI.

Также есть скрипты `start-all.bat`, `start-backend.bat` и `start-frontend.bat`.

### Сборка jar

```powershell
.\mvnw.cmd -DskipTests package
java -jar target\orchestrator-0.0.1-SNAPSHOT.jar
```

React-приложение в jar не входит, его нужно собирать отдельно (`npm run build`).

## Как работает проверка

1. Клиент отправляет `POST /api/validate` с датой отчета, кодами сервисов и файлами.
2. Сервер отбрасывает файлы, которые не относятся к выбранным сервисам.
3. Тип таблицы определяется по самому длинному известному префиксу имени файла.
4. В первом листе книги ищется шапка: выбирается строка среди первых 25, где совпало больше всего колонок схемы.
5. Колонки схемы сопоставляются с колонками файла.
6. Каждая непустая строка проверяется по правилам колонок.
7. Формируется отчет по файлу и общая сводка.
8. Результаты сохраняются в PostgreSQL.

Статусы файла:

| Статус | Значение |
| --- | --- |
| `OK` | Ошибок нет |
| `ERRORS` | Есть ошибки в данных или отсутствуют колонки |
| `UNRECOGNIZED` | Не удалось определить таблицу или найти шапку |
| `FAILED` | Файл не удалось прочитать |

Особенности:

- проверяется только первый лист;
- отсутствующая колонка схемы считается ошибкой;
- лишние колонки дают предупреждение, но не ошибку;
- показываются до 10 примеров ошибок на колонку;
- файлы не из выбранных сервисов молча игнорируются;
- `reportDate` используется для группировки истории и не участвует в проверках.

## Поддерживаемые таблицы

Все схемы зашиты в `src/main/java/com/example/orchestrator/rules/HardcodedRules.java`.

| Таблица | Колонок | Сервис |
| --- | ---: | --- |
| `cbonds_tradings_stocks` | 47 | оба |
| `olb_rtscontract` | 40 | брокерский бизнес |
| `olb_rtsposition` | 19 | брокерский бизнес |
| `olb_rtsclients` | 27 | брокерский бизнес |
| `olb_rtsparameters` | 27 | брокерский бизнес |
| `calypso_live_trades` | 109 | внутренние модели |
| `calypso_marketdataexportreport_vtb_allcurvesquotes` | 19 | внутренние модели |
| `calypso_pao_mortage_amortization` | 10 | внутренние модели |
| `calypso_mrm_qrm_pao_check_livetrades` | 23 | внутренние модели |
| `calypso_riskmeasure` | 13 | внутренние модели |
| `calypso_riskmeasureelement` | 5 | внутренние модели |
| `calypso_rmdataitems` | 8 | внутренние модели |
| `calypso_repo_trades` | 32 | внутренние модели |
| `calypso_trade` | 60 | внутренние модели |
| `calypso_vtb_securities_positions` | 65 | внутренние модели |
| `rudata_ratingshistory` | 41 | внутренние модели |
| `cbonds_trading_grounds` | 21 | внутренние модели |

Итого: 17 таблиц, 566 колонок.

Сервис `BROKER_RISK_INTERNAL_METHODOLOGY` содержит 5 таблиц (160 колонок), сервис `TRADING_BOOK_INTERNAL_MODELS` - 13 таблиц (453 колонки). Таблица `cbonds_tradings_stocks` входит в оба сервиса.

Имя файла должно начинаться с имени таблицы. Например, подойдут `calypso_trade_202610271349.xlsx`, `calypso_trade.xlsx` или `cbonds_tradings_stocks_202610221644.xlsx`.

## Правила валидации

Правила описаны в Java-коде через `ColumnRule`: тип колонки и цепочка модификаторов.

Пример:

```java
ColumnRule.of(
        "till_mat_days",
        "Тип: integer | Обяз.: да | Проверки: >= 0; разница mat_date и trda_date",
        ColumnRule.Type.INTEGER)
    .required()
    .ge("0")
    .custom(ColumnRule.Custom.TILL_MAT_TRDA)
```

Поддерживаются:

- типы: `ANY`, `STRING`, `INTEGER`, `DECIMAL`, `DATE`, `DATETIME`, `TIME`, `BOOLEAN`;
- обязательность и пустые значения: `required`, `blankOnly`;
- уникальность и единственное значение на выгрузку: `unique`, `singleValue`;
- диапазоны: `ge`, `gt`, `le`, `lt`, `between`;
- перечисления, константы и токены: `allowed`, `constant`, `allowToken`;
- регулярные выражения: `pattern`, а также готовые `isin`, `lei`, `mic`, `uuid`, `inn`, `iso4217`, `countryCode`;
- сравнения колонок: `compare`, `betweenColumns`;
- даты: `dateRange` (1900..2100), `yyyymmdd`, `yyyymm`;
- специальные проверки: `KEY_ACCOUNT_INSTR`, `KEY_ACCOUNT_NO_RTS`, `TILL_MAT_TRDA`, `TILL_MAT_OPER`, `MID_FORMULA`, `DATE_SEQUENCE`.

Основные форматы значений:

- числа: `123`, `-12.5`, `1,234.56`;
- даты: `YYYY-MM-DD`, `DD.MM.YYYY`, `DD/MM/YYYY`, `YYYYMMDD`, `YYYYMM`;
- дата-время: ISO, `YYYY-MM-DD HH:mm:ss`, `DD.MM.YYYY HH:mm:ss` и похожие;
- время: `HH:mm:ss` или ISO-время;
- boolean: `true`, `false`, `1`, `0`.

## API

| Метод | Путь | Назначение |
| --- | --- | --- |
| `GET` | `/api/health` | Проверка доступности |
| `GET` | `/api/tables` | Список поддерживаемых таблиц |
| `GET` | `/api/services` | Список сервисов и их таблиц |
| `POST` | `/api/validate` | Загрузка файлов и запуск проверки |
| `GET` | `/api/results/dates` | Последние 10 дат отчетов |
| `GET` | `/api/results?reportDate=YYYY-MM-DD` | Сохраненные запуски за дату |

Пример запуска проверки:

```powershell
curl.exe -F "reportDate=2026-12-06" `
  -F "services=BROKER_RISK_INTERNAL_METHODOLOGY" `
  -F "services=TRADING_BOOK_INTERNAL_MODELS" `
  -F "files=@C:\data\olb_rtscontract_202610211743.xlsx" `
  -F "files=@C:\data\calypso_trade_202610271349.xlsx" `
  http://localhost:8080/api/validate
```

Основные ошибки:

| Код | Причина |
| --- | --- |
| `400` | Нет файлов или сервисов, неизвестный сервис, файлы не относятся к сервисам, неверная дата |
| `413` | Файл больше 50 МБ или запрос больше 500 МБ |
| `415` | Запрос не `multipart/form-data` |
| `500` | Ошибка сохранения или чтения результатов в PostgreSQL |

## База данных

Используются две таблицы:

- `validation_process` - запуск проверки: `process_id` (UUID), `report_date`, `created_at`;
- `validation_result` - результат по файлу: ссылка на процесс, имя файла, таблица, статус, счетчики ошибок и полный JSON отчета в `report_json`.

Настройки PostgreSQL находятся в `application.yaml`. Сейчас используется `spring.jpa.hibernate.ddl-auto: create-drop`, поэтому таблицы создаются при запуске, а при остановке удаляются. История проверок между перезапусками не сохраняется.

Для реального использования нужны миграции (Flyway или Liquibase) и постоянная схема.

## Frontend

React-приложение лежит в `frontend/`:

- `App.jsx` - выбор сервисов, даты и загрузка файлов;
- `Results.jsx` - сводка и карточки файлов;
- `SavedResults.jsx` - история запусков;
- `TablesList.jsx` - список таблиц;
- `api.js` - запросы к `/api`.

Встроенная страница `src/main/resources/static/index.html` написана на чистом HTML/JS, умеет запускать проверку и показывает отчет, но не показывает полную историю запусков.

## Структура проекта

```
src/main/java/com/example/orchestrator/
├── api/            REST-контроллер и DTO
├── config/         CORS, кодировка JSON
├── persistence/    JPA-сущности и сохранение результатов
├── rules/          сервисы, схемы таблиц, DSL правил
└── validation/     чтение XLSX, проверка ячеек, разбор значений

src/main/resources/
├── application.yaml
└── static/index.html

frontend/src/       React-приложение
```

## Тесты и сборка

```powershell
.\mvnw.cmd -DskipTests package   # сборка без тестов
.\mvnw.cmd test                  # тесты, нужен доступный PostgreSQL
cd frontend
npm run lint
npm run build
```

Сейчас есть только тест загрузки Spring-контекста. Тест требует PostgreSQL, так как Hibernate создает схему при старте. `frontend/test.bat` - служебный файл scaffold-а Vite, а не тестовый запуск.

## Ограничения

- Проверяется только первый лист книги.
- Шапка ищется только в первых 25 строках.
- Тип таблицы определяется по имени файла, поэтому переименование файла может сломать обработку.
- Правила зашиты в код, для изменения нужна пересборка.
- Нет проверок ссылочной целостности между файлами.
- Дата отчета не проверяется по данным.
- Лимит: 50 МБ на файл, 500 МБ на запрос.
- `create-drop` очищает историю при перезапуске.
- Нет аутентификации и авторизации.
- CORS разрешен только для `localhost:5173` и `127.0.0.1:5173`.
- Формулы Excel не пересчитываются, используется кэшированное значение.
- Числа с запятой как десятичным разделителем не принимаются.

## Частые проблемы

| Проблема | Решение |
| --- | --- |
| Backend не стартует | Проверьте PostgreSQL и настройки в `application.yaml` |
| `400 Ни один загруженный файл не относится к выбранным сервисам` | Проверьте префикс имени файла и выбранный сервис |
| `Колонка отсутствует в файле` | Добавьте колонку или исправьте ее название |
| История пропала после перезапуска | Это ожидаемо из-за `create-drop` |
| Ошибка CORS | Добавьте адрес frontend в `WebConfig.java` |
| Frontend не видит API | Убедитесь, что backend запущен на порту 8080 |
