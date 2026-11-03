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

| Команда                               | Опис                           |
| ------------------------------------- | ------------------------------ |
| `pnpm dev`                            | Бекенд + storefront паралельно |
| `pnpm backend:dev`                    | Тільки Medusa backend          |
| `pnpm storefront:dev`                 | Тільки storefront              |
| `pnpm build`                          | Збірка всього workspace        |
| `pnpm lint`                           | Лінтинг усіх пакетів           |
| `pnpm format`                         | Форматування Prettier          |
| `pnpm docker:up` / `pnpm docker:down` | Docker Compose                 |

## Порти

| Сервіс               | Порт |
| -------------------- | ---- |
| Medusa API + адмінка | 9000 |
| Storefront           | 3000 |
| PostgreSQL           | 5432 |
| Redis                | 6379 |
| Meilisearch          | 7700 |

## Примітки щодо Medusa v2

- Redis підключено через модуль `workflow-engine-redis` (фонові задачі, workflow,
  зокрема майбутнє резервування позицій).
- pnpm 11+ дозволяє build-скрипти залежностей лише через `allowBuilds`
  у `pnpm-workspace.yaml` (ключ `onlyBuiltDependencies` застарів).
- Кастомні модулі, зв'язки та seed з'являться в наступній ітерації
  (див. `apps/backend/src/{modules,links,jobs,workflows,scripts}`).
