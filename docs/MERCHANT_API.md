# BrudaPay — Руководство по подключению для мерчантов

> Документ описывает подключение **мерчанта** к BrudaPay: как принимать
> депозиты через платёжный API (аутентификация по `X-API-Key`) и как работать
> в личном кабинете через кабинетный API (аутентификация по JWT).
>
> В BrudaPay есть два типа аккаунтов:
> - **merchant** — отдаёт трафик (создаёт депозитные запросы), реквизиты не ведёт;
> - **trader** — принимает трафик и ведёт собственные реквизиты.
>
> Тип аккаунта задаётся полем `merchant_type` в профиле и влияет на доступ к
> операциям с реквизитами.

---

## 0. Общие сведения

| Параметр | Значение |
|----------|----------|
| Протокол | Только HTTPS |
| Base URL | `https://<ваш-brudapay-host>` |
| Префикс API | `/api/v1` |
| Формат | `application/json` (UTF-8) |
| Платёжный API (депозиты) | заголовок `X-API-Key` |
| Кабинетный API | заголовок `Authorization: Bearer <JWT>` |

### Формат ответа (конверт)

Все ответы обёрнуты в единый конверт:

```json
{
  "success": true,
  "data": { },
  "error": null,
  "meta": { "page": 1, "per_page": 20, "total": 134, "total_pages": 7 }
}
```

При ошибке:

```json
{
  "success": false,
  "error": { "code": "BAD_REQUEST", "message": "amount is required" }
}
```

> ⚠️ Полезные данные всегда в поле `data`. Не используйте паттерн `json.data || json` —
> при пустом `data` наружу уйдёт весь конверт.

---

# ЧАСТЬ 1. Платёжный API (приём депозитов)

Используется серверной интеграцией мерчанта. Аутентификация — по API-ключу казино.

## 1.1. Аутентификация

| Заголовок | Обязателен | Описание |
|-----------|:---:|----------|
| `X-API-Key` | да | API-ключ казино. Альтернатива: `Authorization: ApiKey <key>` |
| `Idempotency-Key` | нет | Защита от дублей: повтор с тем же ключом вернёт ту же транзакцию |
| `Content-Type: application/json` | да | |

> Поддерживается **IP whitelist**. Если задан непустой список разрешённых IP,
> запросы с других адресов получают `403 FORBIDDEN`. Аккаунт также должен быть
> в статусе `ACTIVE`.

## 1.2. Создание депозитного запроса

```
POST /api/v1/deposit/create
```

**Тело:**

| Поле | Тип | Обяз. | Описание |
|------|-----|:---:|----------|
| `amount` | number > 0 | да | Сумма депозита |
| `currency` | string(3) | да | ISO-4217, напр. `RUB` |
| `country` | string(2) | да | ISO-3166, напр. `RU` |
| `external_id` | string | нет | Ваш ID операции |
| `player_id` | string | нет | ID игрока |
| `merchant_customer_id` | string | нет | Привязка плательщика (Payer Affinity) |
| `payment_method` | string | нет | `auto` (по умолч.), `card`, `sbp`, ... |

### Пример: curl

```bash
curl -X POST "https://<ваш-brudapay-host>/api/v1/deposit/create" \
  -H "X-API-Key: $BP_API_KEY" \
  -H "Content-Type: application/json" \
  -H "Idempotency-Key: order-10523" \
  -d '{
    "amount": 5000,
    "currency": "RUB",
    "country": "RU",
    "external_id": "order-10523",
    "player_id": "player-778",
    "payment_method": "auto"
  }'
```

### Пример: Python (requests)

```python
import requests

resp = requests.post(
    "https://<ваш-brudapay-host>/api/v1/deposit/create",
    headers={"X-API-Key": BP_API_KEY, "Idempotency-Key": "order-10523"},
    json={"amount": 5000, "currency": "RUB", "country": "RU",
          "external_id": "order-10523", "payment_method": "auto"},
    timeout=15,
)
body = resp.json()
if not body["success"]:
    raise RuntimeError(body["error"]["message"])
data = body["data"]
print(data["transaction_id"], data["status"])
```

**Ответ (`201 Created`):**

```json
{
  "success": true,
  "data": {
    "transaction_id": "8f2c...-...",
    "status": "WAITING_PAYMENT",
    "requisite": { "bank_name": "Sberbank", "holder_name": "...", "account_number": "****1234" },
    "provider": { "id": "b000...", "name": "MajorPay" }
  }
}
```

> `requisite` и `provider` присутствуют, только если маршрутизация сразу подобрала
> провайдера и реквизит. Если их нет — транзакция в статусе `NEW`, дождитесь колбэка
> или опросите статус.

## 1.3. Проверка статуса

```
GET /api/v1/deposit/status/{transaction_id}
```

Заголовок `X-API-Key` обязателен.

**Жизненный цикл статусов:** `NEW` → `ASSIGNED` → `WAITING_PAYMENT` → `PAID`
(или `EXPIRED` / `CANCELLED`).

## 1.4. Колбэки от BrudaPay

BrudaPay уведомляет мерчанта об изменении статуса на ваш `webhook_url`:

```json
{
  "type": "transaction.updated",
  "object": {
    "transaction_id": "8f2c...",
    "external_id": "order-10523",
    "status": "PAID",
    "amount": 5000,
    "currency": "RUB"
  }
}
```

Рекомендации:

- Отвечайте `200 OK` быстро, тяжёлую логику выполняйте асинхронно.
- Делайте обработку идемпотентной по `transaction_id` / `external_id`.
- Критичные операции сверяйте через `GET /deposit/status/{id}`.

---

# ЧАСТЬ 2. Кабинетный API (личный кабинет)

Используется для работы в личном кабинете: баланс, свои транзакции, страховой
депозит и (для трейдеров) реквизиты. Аутентификация — по JWT.

## 2.1. Аутентификация

```
POST /api/v1/auth/login
```

**Тело:**

```json
{ "email": "merchant@example.com", "password": "..." }
```

**Ответ:**

```json
{
  "success": true,
  "data": {
    "access_token": "eyJ...",
    "refresh_token": "eyJ...",
    "expires_in": 900,
    "user": { "id": "...", "email": "...", "role": "MERCHANT", "casino_id": "..." }
  }
}
```

Далее передавайте `Authorization: Bearer <access_token>` в каждом запросе.
Обновление токена:

```
POST /api/v1/auth/refresh   { "refresh_token": "..." }
POST /api/v1/auth/logout    { "refresh_token": "..." }
GET  /api/v1/auth/me
```

> Все эндпоинты `/api/v1/merchant/*` требуют роль `MERCHANT` и привязку к
> `casino_id`. Иначе — `403 FORBIDDEN` (`merchant account required`).

## 2.2. Эндпоинты кабинета

| Метод | Путь | Описание |
|-------|------|----------|
| GET | `/api/v1/merchant/dashboard` | Профиль + баланс + оборот + конверсия |
| GET | `/api/v1/merchant/profile` | Профиль аккаунта |
| GET | `/api/v1/merchant/transactions?limit=&offset=` | Свои транзакции |
| GET | `/api/v1/merchant/balance` | Баланс, замороженный баланс, валюта |
| GET | `/api/v1/merchant/requisites` | Список реквизитов |
| POST | `/api/v1/merchant/requisites` | Создать реквизит (**только trader**) |
| DELETE | `/api/v1/merchant/requisites/{id}` | Удалить реквизит |
| POST | `/api/v1/merchant/insurance/topup` | Пополнить страховой депозит |

### Профиль (`GET /merchant/profile`)

```json
{
  "success": true,
  "data": {
    "casino_id": "...",
    "name": "Demo Casino",
    "api_key": "pk_...",
    "status": "ACTIVE",
    "merchant_type": "trader",
    "insurance_deposit": 100,
    "insurance_required": 100,
    "is_active_trader": true
  }
}
```

### Страховой депозит

Трейдер может заводить реквизиты только после того, как страховой депозит достиг
порога `insurance_required`. Пополнение:

```
POST /api/v1/merchant/insurance/topup
{ "amount": 100 }
```

После успешного пополнения, если `insurance_deposit >= insurance_required`, флаг
`is_active_trader` становится `true`.

### Создание реквизита (только для trader)

```
POST /api/v1/merchant/requisites
{
  "bank_name": "Sberbank",
  "holder_name": "Ivan Ivanov",
  "account_number": "0000111122223333",
  "currency": "RUB",
  "country": "RU",
  "min_amount": 100,
  "max_amount": 50000,
  "daily_limit": 100000
}
```

Возможные ошибки:

| HTTP | Причина |
|-----:|---------|
| 403 | `requisites are available only for trader accounts` — аккаунт типа `merchant` |
| 403 | `insurance deposit required to add requisites` — не внесён страховой депозит |
| 400 | Ошибка валидации тела |

---

## 3. Коды ошибок

| HTTP | `error.code` | Значение |
|-----:|--------------|----------|
| 400 | `BAD_REQUEST` | Некорректный JSON / не хватает полей |
| 401 | `UNAUTHORIZED` | Нет/неверный ключ или JWT |
| 403 | `FORBIDDEN` | Аккаунт неактивен, IP не в whitelist, нет прав/типа |
| 404 | `NOT_FOUND` | Объект не найден |
| 429 | `TOO_MANY_REQUESTS` | Превышен лимит частоты |
| 500 | `INTERNAL_ERROR` | Внутренняя ошибка |

## 4. Рекомендации по ретраям

| Параметр | Рекомендация |
|----------|--------------|
| Таймаут запроса | 10–15 секунд |
| Ретраи | Экспоненциальная задержка (1s, 2s, 4s, 8s), макс. 4–5 попыток |
| Что ретраить | Сетевые ошибки и `5xx`. Не ретраить `4xx` (кроме `429`) |
| Идемпотентность | Всегда передавайте `Idempotency-Key` на создание депозита |
