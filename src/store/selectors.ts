import type { CalendarEvent } from "../types";
import type { RootState } from "./index";

/** Текущий авторизованный пользователь или null */
export const selectCurrentUser = (state: RootState) => {
  const { profile, currentUserId } = state.user;
  if (!currentUserId || !profile) return null;
  return {
    id: currentUserId,
    name: profile.name,
    email: profile.email,
    avatar: profile.avatar ?? undefined,
    password: "",
    createdAt: "",
  };
};

/** ID текущего пользователя или null */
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
 * Возвращает новый массив — используйте совместно с useMemo.
 */
export const selectUserEvents = (state: RootState): CalendarEvent[] => {
  const userId = state.user.currentUserId;
  if (!userId) return [];

  return state.events.items.filter((event) => event.userId === userId);
};
