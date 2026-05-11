# Users Dashboard

Тестовое задание: небольшой дашборд пользователей на базе [dummyjson.com/users](https://dummyjson.com/docs/users).

---

## Скриншоты

| | |
|---|---|
| ![Dashboard](./docs/screenshots/01-dashboard-light.png) | ![Users list](./docs/screenshots/02-users-list-light.png) |
| ![Search active](./docs/screenshots/03-users-search.png) | ![User detail](./docs/screenshots/04-user-detail.png) |

---

## Запуск

**Требования:** Node.js 22+, npm 10+

```bash
npm install
npm run dev
# → http://localhost:5173
```

Остальные команды:

```bash
npm run build      # проверка типов + production-сборка
npm run preview    # локальный запуск production-сборки
npm run lint       # ESLint
npm run typecheck  # tsc --noEmit
```

---

## Почему именно этот стек

### Vite

Нет SEO-требований, нет SSR, нет авторизации с серверным рендером — Next.js был бы избыточен. Vite даёт мгновенный старт и минимальный тулчейн: один процесс сборки, никаких границ RSC/Client Component. Итоговый бандл деплоится на любой статический хостинг без Node-рантайма.

### Tailwind v4 + Radix UI + CVA

Tailwind v4 с `@theme`-переменными в CSS позволяет задать токены дизайна без отдельного `tailwind.config.js`. Компоненты написаны вручную в стиле shadcn: Radix-примитивы (`Avatar`, `Select`, `Separator`, `Slot`) закрывают accessibility и keyboard-навигацию, CVA управляет вариантами через типизированный API, `cn()` (clsx + tailwind-merge) разрешает конфликты классов. Нет `npx shadcn add` — только те четыре Radix-пакета, которые реально используются.

### react-router 7

Де-факто стандарт маршрутизации для React SPA. v7 принёс data-router API из Remix, но в проекте используется только клиентское подмножество: `RouterProvider`, `useParams`, `useSearchParams`, `NavLink`. TanStack Router был бы разумной альтернативой с более удобными типизированными search params, но навязывает файловые соглашения — избыточно для четырёх маршрутов.

### TanStack Query

RTK Query требует Redux-стора и описания эндпоинтов до первого запроса. SWR не имеет `placeholderData: keepPreviousData`, из-за чего при смене страницы список мерцает. TanStack Query решает именно эту задачу: `keepPreviousData` держит предыдущую страницу видимой пока грузится следующая, типизированный error state передаётся напрямую в компонент.

### TanStack Table

Headless-подход: никаких встроенных стилей и разметки, только логика. `useReactTable` принимает колонки и данные, возвращает модель строк и хелперы сортировки — рендер полностью под контролем. Те же данные на мобильном отображаются как карточки без дополнительной логики в таблице.

### recharts

React-native API поверх D3: `<BarChart>`, `<PieChart>`, `<XAxis>` — композиция JSX вместо императивных D3-мутаций. Chart.js работает через canvas и требует ручного lifecycle в React. Nivo мощнее, но тяжелее и избыточен для двух графиков. recharts tree-shaking-friendly — в бандл попадает только то, что импортировано.

### zod

Каждый ответ API проходит через `userSchema.parse()`. Это единственное место runtime-валидации: схемные расхождения dummyjson становятся типизированными ошибками в TanStack Query, а не молчаливыми `undefined` в рантайме. Внутри приложения TS-типы доверяются без повторной проверки.
