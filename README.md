# Doroshenko Motors

Інтернет-магазин б/у автозапчастин в Україні: двигуни, коробки передач, інші
запчастини та послуга заміни двигуна.

## Стек

- **Monorepo**: pnpm workspaces
- **Backend**: Medusa v2 (PostgreSQL, Redis, адмінка)
- **Storefront**: Next.js (App Router) + TypeScript + Tailwind CSS
- **Інфраструктура**: Docker Compose (PostgreSQL 16, Redis 7, Meilisearch)

## Структура

| Каталог           | Призначення                                           |
| ----------------- | ----------------------------------------------------- |
| `apps/backend`    | Medusa v2: API, адмінка, кастомні модулі/зв'язки/jobs |
| `apps/storefront` | Next.js storefront: i18n, Tailwind, клієнт Medusa     |
| `packages/shared` | Спільні типи й константи (локалі, валюта, назва)      |

## Вимоги

- Node.js ≥ 22.23.4 (рекомендовано LTS)
- pnpm ≥ 12
- Docker Desktop

## Швидкий старт

```bash
# 1. Залежності
pnpm install

# 2. Інфраструктура (PostgreSQL, Redis, Meilisearch)
docker compose up -d

# 3. Змінні середовища — скопіювати з прикладів:
#    apps/backend/.env.example  -> apps/backend/.env
#    apps/storefront/.env.example -> apps/storefront/.env.local

# 4. Бекенд (API + адмінка)
pnpm backend:dev
```

- API: http://localhost:9000
- Адмінка: http://localhost:9000/app (при першому запуску створіть адміністратора)
- Storefront: http://localhost:3000 (`pnpm storefront:dev` в іншому терміналі)

Щоб storefront показував товари, створіть в адмінці **publishable API key**
(Settings → API Keys → Publishable) і впишіть його в
`NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY` у `apps/storefront/.env.local`.

Запустити бекенд і storefront разом: `pnpm dev`.

## Команди

| Команда                                                           | Опис                                     |
| ----------------------------------------------------------------- | ---------------------------------------- |
| `pnpm dev`                                                        | Бекенд + storefront паралельно           |
| `pnpm backend:dev`                                                | Тільки Medusa backend                    |
| `pnpm storefront:dev`                                             | Тільки storefront                        |
| `pnpm --filter @doroshenko-motors/backend seed`                   | Заповнити тестовими даними               |
| `pnpm --filter @doroshenko-motors/backend import:inventory <csv>` | Імпорт складу з CSV                      |
| `pnpm build`                                                      | Збірка всього workspace                  |
| `pnpm lint`                                                       | Лінтинг усіх пакетів                     |
| `pnpm typecheck`                                                  | Перевірка типів усіх пакетів             |
| `pnpm e2e`                                                        | Тести замовлення й оплати (див. «Тести») |
| `pnpm format`                                                     | Форматування Prettier                    |
| `pnpm docker:up` / `pnpm docker:down`                             | Docker Compose                           |

## Порти

| Сервіс               | Порт                                |
| -------------------- | ----------------------------------- |
| Medusa API + адмінка | 9000                                |
| Storefront           | 3000 (може зсунутись, якщо зайнято) |
| PostgreSQL           | 55432 (→5432 у контейнері)          |
| Redis                | 56379 (→6379 у контейнері)          |
| Meilisearch          | 7700                                |

## Модель даних

Кастомні модулі Medusa:

- `vehicle` — ієрархія сумісності: `vehicle_make` → `vehicle_model` → `vehicle_generation` → `vehicle_modification`.
- `product_inventory` — унікальні складські позиції `stock_item`: інвентарний номер,
  статус (`available`/`reserved`/`sold`), `reserved_until`, атрибути типів
  `engine`/`gearbox`/`part`, дані донора.
- `service` — послуга заміни двигуна `engine_service`.
- `purchase` — замовлення `purchase_order` (знімок позицій, дані клієнта, сума).
- `lead` — звернення з сайту: зворотний дзвінок і «Повідомити про надходження».

Зв'язки: `Product ↔ StockItem` (1:1), `Product ↔ VehicleModification` (M2M — сумісність).

```mermaid
erDiagram
  PRODUCT ||--|| STOCK_ITEM : "1:1 (inventory_number, status)"
  PRODUCT }o--o{ VEHICLE_MODIFICATION : "M2M compatibility"
  VEHICLE_MAKE ||--o{ VEHICLE_MODEL : "has"
  VEHICLE_MODEL ||--o{ VEHICLE_GENERATION : "has"
  VEHICLE_GENERATION ||--o{ VEHICLE_MODIFICATION : "has"
  ENGINE_SERVICE {
    string title
    int price_from
    int duration_hours
  }
```

## Каталог (store API + storefront)

Кастомні store API-маршрути:

- `GET /store/catalog` — список позицій: фільтри `type`, `make`, `model`, `year`, `volume`, `fuel`,
  `priceFrom`/`priceTo`, `mileageTo`, `video`, `stock`; `code` — частковий пошук за кодом
  двигуна, КПП, OEM чи інвентарним номером; `slug` — точна позиція.
- `GET /store/catalog/facets` — марки, моделі, роки, об'єми й двигуни, які є на складі.
- `GET /store/catalog/:handle` — деталі позиції: атрибути, донор, сумісність.
- `POST /store/catalog/:handle/reserve` — резервування позиції (див. «Кошик і замовлення»).

Storefront: `/dviguny` (каталог із фільтрами) та `/dviguny/:make/:slug`
(сторінка товару з атрибутами, донором і сумісністю).

## Послуги (заміна двигуна)

Кастомний модуль `service`: сутність `engine_service` і `service_booking` (запис на дату).

- `GET /store/services` — список активних послуг.
- `GET /store/services/:slug` — деталі послуги.
- `POST /store/services/:slug/book` — заявка на запис: `customer_name`, `customer_phone`,
  `preferred_date` (YYYY-MM-DD), `vehicle_make`, `vehicle_model`, `vehicle_year`,
  `vehicle_vin` (VIN або код двигуна), `engine_source` (`buy-from-us`/`bring-own`), `note?`.

Storefront: форма запису на `/zamina-dviguna#booking`, проксі `POST /api/services/:slug/book`.
Slug послуги — `replacementServiceSlug` у `src/config/site.ts`.

## Звернення з сайту

- `POST /store/leads` — `{ type: 'callback', customer_phone, customer_name? }` або
  `{ type: 'restock', customer_phone, product_handle }`. Назву товару сервер бере з каталогу.

Storefront: форма `/#callback` на головній і форма на сторінці проданої позиції, проксі
`POST /api/leads`. Успіх показується лише після збереження.

## Сповіщення в Telegram

Бот пише менеджеру про нове замовлення, отриману оплату, замовлення, що потребує рішення, запис
на заміну й звернення з сайту. Повідомлення містять ім'я та телефон клієнта, тому чат має бути
закритим. Без токена або чату сповіщення вимкнено, решта працює як звичайно.

1. Створіть бота в [@BotFather](https://t.me/BotFather), впишіть `TELEGRAM_BOT_TOKEN` у `.env`.
2. Напишіть боту `/start` або додайте його в групу менеджерів.
3. `pnpm --filter @doroshenko-motors/backend telegram:check` покаже `TELEGRAM_CHAT_ID`.
   Впишіть його в `.env` і запустіть команду ще раз: прийде пробне повідомлення.
4. Перезапустіть бекенд.

На сервері `.env` лежить у `deploy/`; після кожної його зміни: `docker compose up -d backend`,
перевірка: `docker compose exec backend medusa exec ./src/scripts/telegram-check.js`.

Повідомлення йдуть через чергу подій у Redis: покупець на Telegram не чекає, а в разі збою бекенд
повторює спроби близько шести годин. Тексти —
[manager-notifications.ts](apps/backend/src/lib/manager-notifications.ts).

## Фото й відео

- **Фото** — стандартний блок «Media» на сторінці товару в адмінці; головне фото (thumbnail)
  іде першим. Без фото вітрина показує плейсхолдер.
- **Відео запуску** — блок «Склад» на сторінці товару: посилання YouTube або файл.
- Файли лежать у `apps/backend/static` (не в git), адреси будуються від `MEDUSA_BACKEND_URL`.
  Для кількох серверів або хостингу без постійного диска потрібен S3-провайдер Medusa;
  домен сховища вказати в `NEXT_PUBLIC_MEDIA_URL` вітрини.
- Каталог кешується на 60 с, тому зміни з'являються на сайті приблизно за хвилину.

## Захист від ботів

Ліміти на одну адресу ([middlewares.ts](apps/backend/src/api/middlewares.ts)): 15 резервів за
30 хв; 10 замовлень, 10 звернень і 10 записів на сервіс за годину. Понад ліміт — `429`.

Покупці звертаються до бекенду через вітрину, тому вона передає їхню адресу заголовком, а
справжність підтверджує спільний `STOREFRONT_PROXY_SECRET` (однаковий в обох `.env`). Без нього
всі покупці вітрини рахуються як одна адреса. Лічильники живуть у пам'яті: розраховано на один
екземпляр бекенду. Від атаки з багатьох адрес це не захищає.

## Тести

```bash
docker compose up -d
pnpm --filter @doroshenko-motors/storefront exec playwright install chromium   # один раз
pnpm e2e                # або: pnpm e2e --skip-build, якщо бекенд не змінювався
```

Скрипт [e2e.mjs](scripts/e2e.mjs) створює окрему базу `medusa_e2e`, збирає обидва застосунки,
запускає їх на портах 9200 і 3200 та проганяє [сценарії](apps/storefront/e2e): гонка за
позицію, скасування, підписи й суми LiqPay, повторні та запізнілі платежі, ліміти, сповіщення,
покупка в браузері. Робоча база не змінюється. Після запуску `.next` містить тестову збірку — перед
`next start` зберіть вітрину знову.

GitHub Actions ([ci.yml](.github/workflows/ci.yml)) виконує формат, типи, лінтер і ці тести для
кожного pull request та для `main`.

## Розгортання

Один сервер із Docker (від 4 ГБ пам'яті: стільки потребує збірка), два домени: сайт і
API з адмінкою. Файли — у [deploy/](deploy).

```bash
cd deploy
cp .env.example .env        # домени й секрети
docker compose up -d --build backend

# Канал продажів, регіон, послуги; виводить ключ — впишіть його в .env
docker compose exec backend medusa exec ./src/scripts/setup-store.js
docker compose exec backend medusa user -e you@example.com -p 'надійний-пароль'

docker compose up -d --build
```

- Міграції виконуються самі перед кожним запуском бекенду, HTTPS-сертифікати отримує Caddy.
- Оновлення: `git pull && docker compose up -d --build`.
- Ключ, домени й `NEXT_PUBLIC_*` вшиваються у вітрину: після їх зміни потрібен `--build`.
- Склад додається імпортом CSV в адмінці. `seed` — лише для розробки, у production не запускати.
- Резервна копія бази (файли з адмінки — у томі `uploads`):
  `docker compose exec -T postgres pg_dump -U postgres medusa | gzip > backup.sql.gz`.

## Кошик і замовлення

Кожна позиція унікальна (залишок = 1), тому додавання до кошика одразу резервує її на 30 хв.

- `POST /store/catalog/:handle/reserve` — резерв; повертає `token` і `reserved_until`.
  Токен має лише покупець, у базі зберігається його SHA-256.
- `DELETE /store/catalog/:handle/reserve` (заголовок `x-reservation-token`) — зняти резерв.
- `POST /store/orders` — `{ customer_name, customer_phone, note?, items: [{ handle, token }],
delivery: { method, city?, branch? }, payment_method: online|manager }`. Закріплює всі
  позиції за замовленням або жодної; чужий чи прострочений резерв → 409 із `handle`.
- `GET /store/orders/:id` — стан замовлення без персональних даних.
- `GET /store/delivery-options` — способи доставки й `online_payment` (чи задано ключі LiqPay).

Життєвий цикл (логіка — [orders.ts](apps/backend/src/lib/orders.ts)):

| Статус замовлення | Позиції        | Коли                                                          |
| ----------------- | -------------- | ------------------------------------------------------------- |
| `new`             | утримуються    | оформлено; чекає менеджера або онлайн-оплати (60 хв)          |
| `confirmed`       | `sold`         | оплату отримано або менеджер підтвердив                       |
| `attention`       | як є           | сума не збіглася або оплата прийшла після зняття утримання    |
| `cancelled`       | знов у продажу | скасував менеджер або минув час онлайн-оплати (+15 хв запасу) |

Переходи статусів — одним SQL `UPDATE … WHERE … RETURNING` у сервісах модулів. Згенерований
Medusa `updateStockItems({ selector })` спершу читає рядки, а потім пише, тому від
одночасних покупців не захищає. Прострочене знімає job `expire-reservations` (кожні 5 хв).

Storefront: кошик у `localStorage` ([cart.ts](apps/storefront/src/lib/cart.ts)), кошик з
оформленням — `/koshyk`, результат — `/zamovlennya/:id`.

## Доставка

Важка доставка (двигуни/КПП 100–250 кг) підтримує два способи:

- **Самовивіз** — безкоштовно.
- **Нова пошта (вантаж/палета)** — фіксована вартість у
  [delivery.ts](apps/backend/src/lib/delivery.ts) (`NOVA_POSHTA_DELIVERY_COST_UAH`).
  Реальний розрахунок вартості й довідник відділень підключаються через API Нової
  пошти (потрібен API-ключ), тому на старті — заглушка.

Метод, місто та відділення зберігаються в `purchase_order`
(`delivery_method`, `delivery_city`, `delivery_branch`, `delivery_cost_uah`).

## Storefront: новий дизайн (верстка)

Каталог і сторінки нового макета живуть на чистих шляхах без префікса локалі
(легасі-сторінки попередніх ітерацій лишились під `/[locale]/…`).

| Шлях                     | Сторінка                                     |
| ------------------------ | -------------------------------------------- |
| `/`                      | Головна (hero, форма підбору, секції)        |
| `/dviguny`               | Каталог: фільтри, сортування, пагінація, SEO |
| `/dviguny/[make]`        | Каталог із зафіксованою маркою               |
| `/dviguny/[make]/[slug]` | Картка позиції                               |
| `/zamina-dviguna`        | Заміна двигуна, форма запису                 |
| `/garantiya`             | Гарантія і повернення                        |
| `/dostavka`              | Доставка і оплата                            |
| `/koshyk`                | Кошик і оформлення замовлення                |
| `/zamovlennya/[id]`      | Стан замовлення, повернення з LiqPay         |

Архітектура нового дизайну:

- **Токени/шрифти** — `tailwind` `@theme` у `src/app/globals.css`. Barlow Condensed
  з бренд-буку не має кирилиці, тому дисплейний шрифт — **Oswald** (latin + cyrillic),
  текст — Inter. Обидва через `next/font/google`.
- **Дані** — `src/lib/data` (`types.ts` інтерфейс, `mock.ts` мок-каталог, `index.ts`
  функції `filterProducts`, `getProduct`, `getSimilarProducts`). Компоненти залежать
  лише від типів, тому підключення Medusa не вимагатиме змін у верстці.
- **Фільтри — тільки в URL** (`searchParams`): `src/lib/filters.ts` містить
  `parseFilters`, `buildQuery`, `countActiveFilters`, `paginationItems`.
  Одна логіка панелі фільтрів для сайдбара (≥768px) і нижньої шторки (<768px).
- **Адреса позиції** — код + інвентарний номер (`/dviguny/skoda/bkc-eng-0004`), бо однакових
  двигунів може бути кілька. Адреса з самим кодом перенаправляє на позицію або на пошук.
- **Підбір за VIN** — `src/lib/vin.ts` визначає лише марку (за WMI); сумісність підтверджує менеджер.
- **Тексти й заглушки** — `src/config/site.ts` (телефон, місто, адреса, гарантія,
  ціни «від») і `src/i18n/uk.ts`; у JSX без хардкоду.
- **Гарантія й доставка** — тексти в `uk.ts` (`warrantyPage`, `deliveryPage`), місця
  `[У ДУЖКАХ]` заповнює власник. Доти сторінки мають `noindex` і їх немає в sitemap; після
  заповнення — `policiesReady: true` у `site.ts`.
- **Скриншоти для звірки** — `pnpm --filter @doroshenko-motors/storefront screenshots`
  (пари `slug=/path`, ширини 390 і 1360, файли в `docs/impl`), перевірка
  горизонтального скролу — `check:overflow`.

## SEO

- Базові metadata: `title`/`description`/`canonical`/`openGraph` у кореневому
  [layout.tsx](apps/storefront/src/app/layout.tsx) та `generateMetadata` на сторінках
  (головна, каталог, товар, послуги, кошик).
- [sitemap.ts](apps/storefront/src/app/sitemap.ts) — карта сайту нового дизайну:
  статичні сторінки, сторінки марок і всі картки позицій.
- [robots.ts](apps/storefront/src/app/robots.ts) — `/robots.txt`: закрито `/api/`,
  вказано sitemap; кошик і замовлення мають `noindex`.
- Мікророзмітка JSON-LD `Product`/`Offer` на сторінці товару (наявність/ціна/SKU).
- Продана позиція (`sold`) лишається в індексі та показує блок «Схожі товари»
  (внутрішні посилання, корисність сторінки).
- Базовий домен задається через `NEXT_PUBLIC_SITE_URL` (для production — реальний домен).

## Адмін-панель (склад і замовлення)

Кастомізація вбудованої адмінки Medusa (`/app`) — без окремого фронтенду.

Admin API (`src/api/admin/`, захищені авторизацією адміна):

- `GET /admin/stock-items` — складські позиції з товаром і ціною; фільтри
  `?status=`, `?type=`, `?q=` (пошук), `?handle=`.
- `POST /admin/stock-items/:id/status` — зміна статусу
  (`available`/`reserved`/`sold`); для `reserved` виставляє `reserved_until` (+30 хв).
- `GET /admin/purchase-orders` — замовлення (новіші перші), `?limit=`/`?offset=`,
  фільтр `?payment_status=pending|paid|failed`.
- `GET /admin/service-bookings` — записи на сервіс (новіші перші), `?limit=`/`?offset=`,
  фільтр `?status=pending|confirmed|cancelled`.
- `POST /admin/service-bookings/:id/status` — зміна статусу запису.
- `GET /admin/leads` — звернення (новіші перші), `?limit=`/`?offset=`, `?status=new|done`.
- `POST /admin/leads/:id/status` — `new` або `done`.
- `POST /admin/stock-items/:id/video` — `{ video_url }`, `null` прибирає відео.
- `POST /admin/stock-items/import` — імпорт складу з CSV (тіло `{ csv }`); наявні
  інвентарні номери пропускаються, помилки валідації повертаються з номером рядка.
- `GET /admin/stock-items/export` — експорт складу: за замовчуванням `.xlsx`,
  `?format=csv` — CSV (колонки сумісні з імпортом: `price_uah` у гривнях,
  `compat_engine_codes` через `;`, плюс `status`/`reserved_until`).
- `POST /admin/purchase-orders/:id/status` — `confirmed` (позиції → «Продано») або
  `cancelled` (позиції → у продаж).
- `GET /admin/purchase-orders/export` — експорт замовлень: `.xlsx` за замовчуванням,
  `?format=csv` — CSV (суми в гривнях, позиції через `;`, статус і дані оплати).

Admin UI (`src/admin/`, авто-виявлення):

- Widget на сторінці товару: інвентарний №, статус позиції, відео запуску.
- Сторінка «Звернення» (`/app/leads`): тема, клієнт, фільтр і зміна статусу.
- Сторінка «Склад» (`/app/stock-items`): таблиця, фільтр за статусом, зміна статусу,
  колонка «Резерв до» (дата завершення + залишок хвилин, прострочені — червоним),
  кнопки «Експорт Excel»/«CSV» і «Переіндексувати пошук».
- Сторінка «Імпорт складу» (`/app/stock-import`): завантаження CSV-файлу або
  вставлення тексту, звіт про імпортовані та пропущені позиції.
- Сторінка «Записи на сервіс» (`/app/service-bookings`): клієнт, авто, бажана дата,
  джерело двигуна, фільтр і зміна статусу.
- Сторінка «Замовлення» (`/app/purchase-orders`): таблиця замовлень із доставкою,
  статусом оплати (badge + провайдер/номер платежу + дата), фільтром за статусом оплати
  та кнопками «Експорт Excel»/«CSV».

Формат CSV описано в [inventory-import.ts](apps/backend/src/lib/inventory-import.ts)
(спільна логіка для адмінки та CLI `import:inventory`).

Валідація вхідних даних — Zod (стандарт Medusa); UI — Medusa UI components.

## Пошук (Meilisearch)

Medusa v2 не має офіційного провайдера Meilisearch (лише PostgreSQL і Medusa Search/Cloud),
тому пошук інтегровано напряму офіційним JS-клієнтом `meilisearch`.

- [search.ts](apps/backend/src/lib/search.ts) — клієнт, документи каталогу
  (`handle`, `title`, `spec`, `type`, `status`, `inventory_number`, донор, ціна),
  індексація та пошук.
- `GET /store/search?q=&type=&limit=` — пошук з фільтром за типом.
- `pnpm --filter @doroshenko-motors/backend index:search` — індексація каталогу
  (запускати після `seed` / `import:inventory`).
- Автоматична переіндексація: scheduled job `reindex-search` кожні 5 хв
  (`src/jobs/reindex-search.ts`) + кнопка «Переіндексувати пошук» на сторінці
  «Склад» в адмінці (`POST /admin/search/reindex`).
- Storefront шукає за кодом через `GET /store/catalog?code=`; Meilisearch у новому дизайні
  ще не підключено.

Змінні середовища: `MEILISEARCH_HOST`, `MEILISEARCH_API_KEY`.

## Оплата (LiqPay)

Інтеграція LiqPay через сторінку оплати (checkout) + server-to-server callback.

- [liqpay.ts](apps/backend/src/lib/payments/liqpay.ts) — формування `data`/`signature`
  (base64-json + `sha1(private_key + data + private_key)`), перевірка підпису callback.
- `POST /store/orders` з `payment_method=online` повертає `payment.data`/`payment.signature`;
  браузер POST-формою переходить на сторінку оплати LiqPay.
- `POST /payment/liqpay/callback` — перевіряє підпис, суму й валюту. `success` → `paid`
  і `confirmed`; `failure`/`error` → `failed` (можна оплатити ще раз); `reversed` → `refunded`;
  проміжні статуси ігноруються. Повторні callback безпечні.
- Після оплати LiqPay повертає клієнта на `/zamovlennya/:id`; сторінка сама чекає callback.

Змінні середовища: `LIQPAY_PUBLIC_KEY`, `LIQPAY_PRIVATE_KEY`, `LIQPAY_SANDBOX=1` (тестові
платежі зараховуються; у production прибрати), `STORE_URL` (для `result_url`),
`MEDUSA_BACKEND_URL` (для callback, має бути доступний з інтернету). Без ключів онлайн-оплата
вимкнена: замовлення оформлюється з узгодженням через менеджера.

## Примітки щодо Medusa v2

- Redis підключено через модуль `workflow-engine-redis` (фонові задачі, workflow,
  зокрема резервування позицій). Event bus залишається локальним (для dev).
- pnpm 11+ дозволяє build-скрипти залежностей лише через `allowBuilds`
  у `pnpm-workspace.yaml` (ключ `onlyBuiltDependencies` застарів).
- `medusa develop` **не** запускає міграції автоматично — перед першим стартом
  виконайте `pnpm --filter @doroshenko-motors/backend exec medusa db:migrate`.
- Ім'я кастомного модуля `product_inventory` і таблиці `stock_item` обрано,
  щоб уникнути конфлікту зі вбудованим Inventory module (таблиця `inventory_item`).
