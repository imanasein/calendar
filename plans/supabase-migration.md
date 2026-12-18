# Миграция на Supabase — План

> Создан: 2026-12-18
> Статус: ⏳ Ожидает выполнения (ожидает создания проекта Supabase)

---

## Итоговый стек

```
┌─────────────────────────────────────────┐
│  React + Vite (сборка на VPS)           │
│  ├── Supabase Client (SDK)              │
│  ├── Redux Toolkit (state)              │
│  └── Chakra UI (components)             │
└─────────────────────────────────────────┘
                 │ HTTP/HTTPS
                 ▼
┌─────────────────────────────────────────┐
│  Supabase Cloud (бесплатно)              │
│  ├── Auth (login/register/logout)       │
│  ├── PostgreSQL (profiles + events)     │
│  ├── Row Level Security                 │
│  └── REST API (автоматически)           │
└─────────────────────────────────────────┘
```

---

## Этап 0: Регистрация и создание проекта

- [ ] 0.1 Зайти на [supabase.com](https://supabase.com) → Sign Up
- [ ] 0.2 New Project → бесплатный план ($0)
- [ ] 0.3 Заполнить: Project name, Region, Password
- [ ] 0.4 Получить `SUPABASE_URL` и `SUPABASE_ANON_KEY`

---

## Этап 1: Создание базы данных

- [ ] 1.1 Создать таблицы `profiles` и `events` (SQL ниже)
- [ ] 1.2 Включить Row Level Security (RLS) и политики

### SQL для таблиц

```sql
-- Таблица пользователей (расширяет встроенную auth.users)
create table profiles (
  id uuid references auth.users not null primary key,
  name text not null,
  email text not null,
  avatar text,
  created_at timestamptz default now()
);

-- Таблица событий
create table events (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users not null,
  title text not null,
  description text,
  date text not null,          -- 'YYYY-MM-DD'
  start_time text,             -- 'HH:mm'
  end_time text,               -- 'HH:mm'
  type text not null,          -- 'meeting', 'birthday', etc.
  created_at timestamptz default now()
);
```

### SQL для RLS

```sql
-- Включить RLS
alter table profiles enable row level security;
alter table events enable row level security;

-- Политики для profiles
create policy "Users can view own profile"
  on profiles for select using ( auth.uid() = id );

create policy "Users can update own profile"
  on profiles for update using ( auth.uid() = id );

-- Политики для events
create policy "Users can view own events"
  on events for select using ( auth.uid() = user_id );

create policy "Users can insert own events"
  on events for insert with check ( auth.uid() = user_id );

create policy "Users can update own events"
  on events for update using ( auth.uid() = user_id );

create policy "Users can delete own events"
  on events for delete using ( auth.uid() = user_id );
```

---

## Этап 2: Установка SDK

- [ ] 2.1 `npm install @supabase/supabase-js`
- [ ] 2.2 Создать `src/api/supabaseClient.ts`
- [ ] 2.3 Создать `.env` с `VITE_SUPABASE_URL` и `VITE_SUPABASE_ANON_KEY`

---

## Этап 3: Реализация SupabaseEventsRepository

- [ ] 3.1 Создать `src/api/supabaseEvents.ts`
- [ ] 3.2 Реализовать `IEventsRepository` через Supabase

---

## Этап 4: Миграция Auth

- [ ] 4.1 Создать `src/api/supabaseAuth.ts`
- [ ] 4.2 Обновить `src/store/userSlice.ts`
- [ ] 4.3 Обновить `src/store/index.ts` (убрать localStorage sync)

---

## Этап 5: Подключение в Redux

- [ ] 5.1 Обновить `src/store/eventsSlice.ts`
- [ ] 5.2 Заменить `eventsRepo` на `supabaseEventsRepo`

---

## Этап 6: Миграция данных

- [ ] 6.1 Написать `scripts/migrate-mocks.ts`
- [ ] 6.2 Импортировать MOCK_EVENTS в Supabase
- [ ] 6.3 Создать тестового пользователя

---

## Этап 7: Тестирование и деплой

- [ ] 7.1 Проверить все CRUD операции
- [ ] 7.2 Проверить RLS политики
- [ ] 7.3 Задеплоить фронтенд на VPS
- [ ] 7.4 Настроить nginx (если нужно)

---

## Что нужно от пользователя

1. Создать проект в Supabase (этап 0)
2. Выполнить SQL (этап 1)
3. Скинуть `SUPABASE_URL` и `SUPABASE_ANON_KEY`
4. Начать миграцию (этапы 2-7)
