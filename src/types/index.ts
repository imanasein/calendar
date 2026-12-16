export type EventColor =
  | "coral"
  | "sunny"
  | "sky"
  | "leaf"
  | "lavender"
  | "mint"
  | "peach"
  | "periwinkle";

/**
 * HEX-значения цветов событий. Подобраны так, чтобы не повторяться
 * и хорошо отличаться друг от друга.
 */
export const EVENT_COLOR_HEX: Record<EventColor, string> = {
  coral: "#FF9595",
  sunny: "#FFE98C",
  sky: "#42BBFF",
  leaf: "#8FE3A0",
  lavender: "#C9A7EB",
  mint: "#7FE0D4",
  peach: "#FFBD8C",
  periwinkle: "#B5B9FF",
};

/** Возвращает HEX-цвет события (с запасным вариантом для старых данных) */
export function getEventColorHex(color: string): string {
  return EVENT_COLOR_HEX[color as EventColor] ?? color;
}

/** Типы событий — определяют иконку и цвет метки */
export const EVENT_TYPES = [
  "birthday",
  "meeting",
  "study",
  "sport",
  "work",
  "medical",
  "travel",
  "other",
] as const;

export type EventType = (typeof EVENT_TYPES)[number];

export interface EventTypeMeta {
  /** Человекочитаемое название типа */
  label: string;
  /** Цвет метки по умолчанию */
  color: EventColor;
}

/** Метаданные типов событий: подпись и цвет */
export const EVENT_TYPE_META: Record<EventType, EventTypeMeta> = {
  birthday: { label: "День рождения", color: "coral" },
  meeting: { label: "Встреча", color: "sky" },
  study: { label: "Занятия", color: "lavender" },
  sport: { label: "Спорт", color: "leaf" },
  work: { label: "Работа", color: "periwinkle" },
  medical: { label: "Здоровье", color: "mint" },
  travel: { label: "Поездка", color: "peach" },
  other: { label: "Другое", color: "sunny" },
};

export interface CalendarEvent {
  /** Уникальный идентификатор события */
  id: string;
  /** Владелец события (id пользователя) */
  userId: string;
  /** Название события */
  title: string;
  /** Описание (необязательно) */
  description?: string;
  /** Дата события в формате yyyy-MM-dd */
  date: string;
  /** Время начала в формате HH:mm */
  startTime?: string;
  /** Время окончания в формате HH:mm */
  endTime?: string;
  /** Тип события (иконка) */
  type: EventType;
  /** Цвет метки события */
  color: EventColor;
}

export interface User {
  /** Уникальный идентификатор пользователя */
  id: string;
  /** Имя пользователя */
  name: string;
  /** Email (используется как логин, хранится в нижнем регистре) */
  email: string;
  /** Аватар: data URL изображения или эмодзи (необязательно) */
  avatar?: string;
  /**
   * Пароль в открытом виде.
   * ВАЖНО: только для демонстрации. В реальном приложении храните хэш.
   */
  password: string;
  /** Дата регистрации (ISO) */
  createdAt: string;
}

export type AuthStatus = "idle" | "loading" | "authenticated" | "error";
