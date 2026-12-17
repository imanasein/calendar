import type { CalendarEvent, User } from "../types";
import type { RootState } from "./index";
import { MOCK_EVENTS } from "../data/mocks";

/** Текущий авторизованный пользователь или null */
export const selectCurrentUser = (state: RootState): User | null =>
  state.user.users.find((user) => user.id === state.user.currentUserId) ?? null;

/** Все зарегистрированные пользователи */
export const selectUsers = (state: RootState): User[] => state.user.users;

/** id текущего пользователя или null */
export const selectCurrentUserId = (state: RootState): string | null =>
  state.user.currentUserId;

/** Авторизован ли пользователь */
export const selectIsAuthenticated = (state: RootState): boolean =>
  Boolean(state.user.currentUserId);

/** Статус авторизации */
export const selectAuthStatus = (state: RootState) => state.user.status;

/** Текст ошибки авторизации */
export const selectAuthError = (state: RootState) => state.user.error;

/** Все события в хранилище */
export const selectAllEvents = (state: RootState): CalendarEvent[] =>
  state.events.items;

/**
 * События текущего пользователя.
 * Если у пользователя нет своих событий — возвращает моковые данные
 * для демонстрации функциональности.
 * Возвращает новый массив — используйте совместно с useMemo.
 */
export const selectUserEvents = (state: RootState): CalendarEvent[] => {
  const userId = state.user.currentUserId;
  if (!userId) return MOCK_EVENTS;

  const userOwnEvents = state.events.items.filter(
    (event) => event.userId === userId,
  );

  // Если пользователь ещё не создал событий — показываем моковые
  if (userOwnEvents.length === 0) {
    return MOCK_EVENTS;
  }

  return userOwnEvents;
};
