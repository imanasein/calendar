import type { CalendarEvent, User } from "../types";

const USERS_KEY = "calendar.users";
const SESSION_KEY = "calendar.session.userId";
const EVENTS_KEY = "calendar.events";

/** Доступен ли localStorage (защита от SSR и приватного режима) */
function isBrowser(): boolean {
  return typeof window !== "undefined" && typeof window.localStorage !== "undefined";
}

function readJson<T>(key: string, fallback: T): T {
  if (!isBrowser()) return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeJson<T>(key: string, value: T): void {
  if (!isBrowser()) return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // игнорируем ошибки квоты / приватного режима
  }
}

/** Загружает список зарегистрированных пользователей */
export function loadUsers(): User[] {
  return readJson<User[]>(USERS_KEY, []);
}

/** Сохраняет список пользователей */
export function saveUsers(users: User[]): void {
  writeJson(USERS_KEY, users);
}

/** Загружает id текущего авторизованного пользователя */
export function loadCurrentUserId(): string | null {
  return readJson<string | null>(SESSION_KEY, null);
}

/** Сохраняет id текущего пользователя (null — выход) */
export function saveCurrentUserId(id: string | null): void {
  writeJson(SESSION_KEY, id);
}

/** Загружает все события из хранилища */
export function loadEvents(): CalendarEvent[] {
  return readJson<CalendarEvent[]>(EVENTS_KEY, []);
}

/** Сохраняет события в хранилище */
export function saveEvents(events: CalendarEvent[]): void {
  writeJson(EVENTS_KEY, events);
}
