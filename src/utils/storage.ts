import type { CalendarEvent, User } from "../types";
import { STORAGE_KEYS } from "./constants";

/** Доступен ли localStorage (защита от SSR и приватного режима) */
function isBrowser(): boolean {
  return (
    typeof window !== "undefined" && typeof window.localStorage !== "undefined"
  );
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
  return readJson<User[]>(STORAGE_KEYS.USERS, []);
}

/** Сохраняет список пользователей */
export function saveUsers(users: User[]): void {
  writeJson(STORAGE_KEYS.USERS, users);
}

/** Загружает id текущего авторизованного пользователя */
export function loadCurrentUserId(): string | null {
  return readJson<string | null>(STORAGE_KEYS.SESSION, null);
}

/** Сохраняет id текущего пользователя (null — выход) */
export function saveCurrentUserId(id: string | null): void {
  writeJson(STORAGE_KEYS.SESSION, id);
}

/** Загружает все события из хранилища */
export function loadEvents(): CalendarEvent[] {
  return readJson<CalendarEvent[]>(STORAGE_KEYS.EVENTS, []);
}

/** Сохраняет события в хранилище */
export function saveEvents(events: CalendarEvent[]): void {
  writeJson(STORAGE_KEYS.EVENTS, events);
}
