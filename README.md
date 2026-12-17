# Calendar Event App

Интерактивное веб-приложение для управления событиями календаря. Построено на React + TypeScript с использованием Redux Toolkit для управления состоянием и Chakra UI для компонентов интерфейса.

## Возможности

- **Навигация по месяцам** — переключение между месяцами с отображением событий
- **Добавление событий** — диалог создания с выбором типа, времени и описания
- **Удаление событий** — удаление из списка событий дня
- **Авторизация** — система регистрации/входа с защитой маршрутов
- **Тёмная тема** — переключение светлой/тёмной палитры
- **Персистентность** — данные сохраняются в localStorage между сессиями
- **Адаптивный дизайн** — оптимизация под мобильные устройства (max-width 520px)

## Стек технологий

| Компонент             | Технология                     |
| --------------------- | ------------------------------ |
| Фреймворк             | React 19 + TypeScript          |
| Сборщик               | Vite 8                         |
| Управление состоянием | Redux Toolkit + react-redux    |
| UI-библиотека         | Chakra UI v3                   |
| Роутинг               | React Router DOM v7            |
| Даты                  | date-fns v4                    |
| Стили                 | CSS-in-JS (Chakra UI Theme)    |

## Структура проекта

```
src/
├── api/                    # API-слой (интерфейс + моки)
│   └── eventsApi.ts        # IEventsRepository + MockEventsRepository
├── components/             # UI-компоненты
│   ├── auth/               # Обёртки для авторизованных/публичных маршрутов
│   ├── BottomNav/          # Нижняя навигация (добавить событие)
│   ├── CalendarGrid/       # Сетка календаря
│   ├── DayCell/            # Ячейка дня с индикаторами событий
│   ├── EventDialog/        # Диалог создания/редактирования события
│   ├── EventIcon/          # Иконка типа события
│   ├── EventList/          # Список событий дня
│   ├── Header/             # Заголовок календаря (месяц, навигация)
│   ├── icons/              # SVG-иконки
│   └── ui/                 # Chakra UI провайдеры
├── data/                   # Моковые данные
│   └── mocks.ts            # ~21 демо-событие на 3 недели
├── hooks/                  # Кастомные хуки
│   └── useHoliday.ts       # Праздники из публичного API
├── pages/                  # Страницы приложения
│   ├── HomePage.tsx        # Главная — календарь + события
│   ├── LoginPage.tsx       # Вход
│   ├── ProfilePage.tsx     # Профиль пользователя
│   └── RegisterPage.tsx    # Регистрация
├── routes/                 # Роуты с защитой
│   ├── ProtectedRoute.tsx
│   └── PublicOnlyRoute.tsx
├── store/                  # Redux-слайсы
│   ├── calendarSlice.ts    # Состояние календаря (текущая/выбранная дата)
│   ├── eventsSlice.ts      # CRUD-операции с событиями
│   ├── hooks.ts            # typed useDispatch/useSelector
│   ├── index.ts            # configureStore + персистентность
│   ├── selectors.ts        # селекторы (пользователь, события, авторизация)
│   └── userSlice.ts        # состояние авторизации
├── types/                  # Общие типы
│   └── index.ts            # EventTypeConfig, CalendarEvent, User
└── utils/                  # Утилиты
    ├── date.ts             # Утилиты для работы с датами
    ├── image.ts            # Работа с изображениями
    └── storage.ts          # localStorage (события, пользователи, userId)
```

## Архитектура

### Единый источник правды для типов событий

Конфигурация типов событий определена в `src/types/index.ts`:

```
EVENT_TYPE_CONFIGS (массив)
  ├── key: "birthday"
  ├── label: "День рождения"
  ├── colorKey: "coral"
  ├── colorHex: "#FF9595"
  └── iconKey: "CakeIcon"
  ...
```

Из `EVENT_TYPE_CONFIGS` автоматически выводятся:
- `EventType` — строковый тип (ключ)
- `EVENT_TYPES` — массив ключей
- `EVENT_TYPE_META` — словарь «ключ → полная конфигурация»
- `EVENT_COLOR_HEX` — словарь «ключ цвета → HEX»

Добавление нового типа — одна запись в `EVENT_TYPE_CONFIGS`.

### API-слой

Интерфейс `IEventsRepository` (`src/api/eventsApi.ts`) определяет контракт для всех источников данных:

```typescript
interface IEventsRepository {
  getUserEvents(userId: string): Promise<CalendarEvent[]>;
  getEventById(eventId: string): Promise<CalendarEvent | undefined>;
  createEvent(event: Omit<CalendarEvent, "id">): Promise<CalendarEvent>;
  updateEvent(event: CalendarEvent): Promise<CalendarEvent>;
  deleteEvent(eventId: string): Promise<void>;
}
```

Текущая реализация — `MockEventsRepository` (локальный массив). Для подключения Supabase достаточно создать новый класс-реализацию и заменить singleton `eventsRepo`.

### Управление состоянием

```
Store
├── calendar  — currentDate, selectedDate
├── events    — CalendarEvent[] (items)
└── user      — users[], currentUserId, status, error
```

Redux-слайсы работают с моковыми данными. При подключении сервера CRUD-операции будут делегироваться через `eventsRepo`.

## Установка и запуск

```bash
# Установка зависимостей
npm install

# Запуск dev-сервера (http://localhost:5173)
npm run dev

# Сборка production-бандла (dist/)
npm run build

# Предпросмотр сборки
npm run preview

# Линтинг
npm run lint
```

## Подключение Supabase (план)

1. Установить `@supabase/supabase-js`
2. Создать таблицу `events` в Supabase с колонками: `id`, `user_id`, `title`, `description`, `date`, `start_time`, `end_time`, `type`
3. Создать `src/api/supabaseEvents.ts` с реализацией `IEventsRepository`
4. В `src/store/index.ts` заменить `eventsRepo` на `supabaseEventsRepo`
5. Убрать синхронизацию с localStorage (Supabase берёт персистентность на себя)

## Типы событий

| Ключ       | Название      | Цвет       | HEX        | Иконка         |
| ---------- | ------------- | ---------- | ---------- | -------------- |
| birthday   | День рождения | coral      | #FF9595  | CakeIcon       |
| meeting    | Встреча       | sky        | #42BBFF  | UsersIcon      |
| study      | Занятия       | lavender   | #C9A7EB  | BookOpenIcon   |
| sport      | Спорт         | leaf       | #8FE3A0  | DumbbellIcon   |
| work       | Работа        | periwinkle | #B5B9FF  | BriefcaseIcon  |
| medical    | Здоровье      | mint       | #7FE0D4  | HeartPulseIcon |
| travel     | Поездка       | peach      | #FFBD8C  | PlaneIcon      |
| other      | Другое        | sunny      | #FFE98C  | StarIcon       |
 