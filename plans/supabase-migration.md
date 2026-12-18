# Миграция на Supabase — План

> Создан: 2026-12-18
> Статус: ✅ Выполнено (build успешен, TypeScript чист)

---

## Что было сделано

### Этап 0: База данных ✅
- Таблицы `profiles` и `events` созданы вручную в Dashboard Supabase
- RLS политики настроены (каждый пользователь видит только свои данные)

### Этап 1: Настройка окружения ✅
- Создан `.env.local` с `VITE_SUPABASE_URL` и `VITE_SUPABASE_ANON_KEY`
- `.env.local` добавлен в `.gitignore` (через `*.local`)
- Создан `src/api/supabaseClient.ts` — инициализация клиента Supabase с типизацией
- Создан `src/api/database.types.ts` — TypeScript-типы для схемы БД

### Этап 2: Миграция Events ✅
- Создан `src/api/supabaseEvents.ts` — реализация `IEventsRepository` через Supabase
  - `getUserEvents(userId)` — получение событий пользователя
  - `getEventById(eventId)` — получение одного события
  - `createEvent(event)` — создание события
  - `updateEvent(event)` — обновление события
  - `deleteEvent(eventId)` — удаление события
- Обновлён `src/store/eventsSlice.ts` — добавлены async thunks (`fetchEvents`, `createEvent`, `updateEvent`, `deleteEvent`)
- Обновлён `src/store/index.ts` — убрана localStorage-синхронизация
- Обновлён `src/store/selectors.ts` — убран MOCK_EVENTS fallback
- Обновлён `src/pages/HomePage.tsx` — загрузка событий через `useEffect`, CRUD через thunks
- Обновлён `src/components/EventDialog/EventDialog.tsx` — асинхронный onSubmit, убран лишний `color`

### Этап 3: Миграция Auth ✅
- Создан `src/api/supabaseAuth.ts` — обёртка над Supabase Auth:
  - `signUp(email, password, name)` — регистрация + создание профиля
  - `signIn(email, password)` — вход
  - `signOut()` — выход
  - `getCurrentUser()` — получение пользователя + профиля
  - `updateProfile(userId, updates)` — обновление профиля
  - `onAuthStateChange(callback)` — слушатель изменений сессии
  - `getSession()` — получение текущей сессии
- Обновлён `src/store/userSlice.ts` — все операции через async thunks:
  - `initializeAuth` — восстановление сессии при загрузке
  - `register`, `login`, `logout`, `updateProfile` — async thunks
  - Убраны localStorage-зависимости
- Обновлены страницы:
  - `src/pages/LoginPage.tsx` — async dispatch login thunks
  - `src/pages/RegisterPage.tsx` — async dispatch register thunks
  - `src/pages/ProfilePage.tsx` — async dispatch updateProfile/logout thunks
- Обновлён `src/store/selectors.ts` — `selectCurrentUser` возвращает объект User из profile

### Этап 4: Сессии и восстановление ✅
- Обновлён `src/main.tsx`:
  - `initializeAuth()` при старте — восстановление сессии
  - `onAuthStateChange` — слушатель изменений аутентификации
  - Автоматическое обновление Redux state при SIGNED_IN/SIGNED_OUT

### Этап 5: Проверка ✅
- TypeScript: ✅ чистый (0 ошибок)
- Build: ✅ успешен (731ms, 1.05 MB bundle)

---

## Архитектура

```
┌──────────────────────────────────────────────────┐
│  React + Vite (сборка на VPS)                    │
│  ├── Supabase Client (SDK)                       │
│  │   ├── supabaseClient.ts (инициализация)       │
│  │   ├── supabaseEvents.ts (CRUD events)         │
│  │   └── supabaseAuth.ts (auth operations)       │
│  ├── Redux Toolkit (state + thunks)              │
│  │   ├── eventsSlice.ts (async thunks)           │
│  │   └── userSlice.ts (async thunks)             │
│  └── Chakra UI (components)                      │
└──────────────────────────────────────────────────┘
                  │ HTTPS
                  ▼
┌──────────────────────────────────────────────────┐
│  Supabase Cloud                                  │
│  ├── Auth (email/password, JWT)                  │
│  ├── PostgreSQL                                  │
│  │   ├── profiles (id, name, email, avatar)     │
│  │   └── events (user_id, title, date, type...) │
│  ├── Row Level Security                          │
│  └── Auto REST API                               │
└──────────────────────────────────────────────────┘
```

---

## Что изменилось в коде

### Новые файлы
| Файл | Назначение |
|------|-----------|
| `.env.local` | Supabase credentials (URL + anon key) |
| `src/api/supabaseClient.ts` | Инициализация Supabase клиента |
| `src/api/database.types.ts` | TypeScript-типы для схемы БД |
| `src/api/supabaseEvents.ts` | CRUD events через Supabase |
| `src/api/supabaseAuth.ts` | Auth operations через Supabase |

### Изменённые файлы
| Файл | Что изменилось |
|------|---------------|
| `src/store/eventsSlice.ts` | Sync reducers → async thunks, убран localStorage |
| `src/store/userSlice.ts` | Полная миграция на Supabase Auth, убран localStorage |
| `src/store/index.ts` | Убрана subscribe-синхронизация с localStorage |
| `src/store/selectors.ts` | selectCurrentUser из profile, убран MOCK_EVENTS |
| `src/pages/HomePage.tsx` | fetchEvents в useEffect, CRUD через thunks |
| `src/pages/LoginPage.tsx` | Async dispatch login thunk |
| `src/pages/RegisterPage.tsx` | Async dispatch register thunk |
| `src/pages/ProfilePage.tsx` | Async dispatch updateProfile/logout thunks |
| `src/main.tsx` | initializeAuth + onAuthStateChange при старте |
| `src/components/EventDialog/EventDialog.tsx` | Async onSubmit, убран `color` |

### Удалённые зависимости
- localStorage для пользователей — больше не используется
- localStorage для событий — больше не используется
- `MOCK_EVENTS` — больше не используется в селекторах
- `DEMO_USER` — больше не создаётся

---

## Как запустить

```bash
# 1. Убедитесь, что .env.local создан и заполнен
# 2. Запуск dev-сервера
npm run dev

# 3. Сборка для продакшена
npm run build
```

## Тестовый пользователь
- Email: `test@example.com`
- Пароль: `123456`

## Что можно добавить в будущем
1. Оптимистичные обновления (optimistic UI) для лучшего UX
2. Реалтайм-подписка на события через Supabase Realtime
3. Загрузка аватаров в Supabase Storage
4. Email confirmation при регистрации
5. Reset password функциональность
6. Social auth (Google, GitHub и т.д.)
