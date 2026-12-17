/* ------------------------------------------------------------------ */
/*  Calendar Event App — shared types                                  */
/* ------------------------------------------------------------------ */

/* ================================================================== */
/*  EventTypeConfig — единый источник правды для каждого типа события   */
/* ================================================================== */

export interface EventTypeConfig {
  /** Уникальный идентификатор типа (используется в CalendarEvent.type) */
  key: string;
  /** Отображаемое название */
  label: string;
  /** Название цвета из палитры (ключ для EVENT_COLOR_PALETTE) */
  colorKey: string;
  /** Шестнадцатеричное представление цвета */
  colorHex: string;
  /** Иконка (имя компонента-иконки) */
  iconKey: string;
}

/**
 * Палитра цветов. Каждый ключ — название оттенка, значение — HEX.
 */
export const EVENT_COLOR_PALETTE: Record<string, string> = {
  coral: "#FF9595",
  sunny: "#FFE98C",
  sky: "#42BBFF",
  leaf: "#8FE3A0",
  lavender: "#C9A7EB",
  mint: "#7FE0D4",
  peach: "#FFBD8C",
  periwinkle: "#B5B9FF",
} as const;

/**
 * Массив конфигураций всех типов событий.
 * Порядок определяет отображение в UI-селекторе.
 *
 * Этот массив — ЕДИНСТВЕННЫЙ источник правды: из него автоматически
 * выводятся EventType, EVENT_TYPES, EVENT_TYPE_META, EVENT_COLOR_HEX.
 */
export const EVENT_TYPE_CONFIGS = [
  { key: "birthday", label: "День рождения", colorKey: "coral", colorHex: EVENT_COLOR_PALETTE.coral, iconKey: "CakeIcon" },
  { key: "meeting", label: "Встреча", colorKey: "sky", colorHex: EVENT_COLOR_PALETTE.sky, iconKey: "UsersIcon" },
  { key: "study", label: "Занятия", colorKey: "lavender", colorHex: EVENT_COLOR_PALETTE.lavender, iconKey: "BookOpenIcon" },
  { key: "sport", label: "Спорт", colorKey: "leaf", colorHex: EVENT_COLOR_PALETTE.leaf, iconKey: "DumbbellIcon" },
  { key: "work", label: "Работа", colorKey: "periwinkle", colorHex: EVENT_COLOR_PALETTE.periwinkle, iconKey: "BriefcaseIcon" },
  { key: "medical", label: "Здоровье", colorKey: "mint", colorHex: EVENT_COLOR_PALETTE.mint, iconKey: "HeartPulseIcon" },
  { key: "travel", label: "Поездка", colorKey: "peach", colorHex: EVENT_COLOR_PALETTE.peach, iconKey: "PlaneIcon" },
  { key: "other", label: "Другое", colorKey: "sunny", colorHex: EVENT_COLOR_PALETTE.sunny, iconKey: "StarIcon" },
] as const;

/* ------------------------------------------------------------------ */
/*  Выводимые типы (автоматически из EVENT_TYPE_CONFIGS)               */
/* ------------------------------------------------------------------ */

/** Допустимые значения типа события (строгая типизация из конфига) */
export type EventType = (typeof EVENT_TYPE_CONFIGS)[number]["key"];

/** Список всех ключей типов — удобно для перебора в циклах */
export const EVENT_TYPES: EventType[] = EVENT_TYPE_CONFIGS.map(
  (cfg) => cfg.key,
);

/**
 * Словарь «ключ типа → полная конфигурация».
 * Ключи — строковые, приводятся к EventType для удобства.
 */
export const EVENT_TYPE_META: Record<string, EventTypeConfig> = Object.fromEntries(
  EVENT_TYPE_CONFIGS.map((cfg) => [cfg.key, cfg]),
) as Record<EventType, EventTypeConfig>;

/**
 * Словарь «ключ цвета → HEX-значение».
 * Выводится из EVENT_TYPE_CONFIGS, чтобы не дублировать HEX-коды.
 */
export const EVENT_COLOR_HEX: Record<string, string> = Object.fromEntries(
  EVENT_TYPE_CONFIGS.map((cfg) => [cfg.colorKey, cfg.colorHex]),
) as Record<string, string>;

/**
 * Словарь «ключ иконки → имя React-компонента».
 * Используется в EventDialog и EventIcon для динамического рендера.
 */
export const EVENT_ICON_MAP: Record<string, string> = Object.fromEntries(
  EVENT_TYPE_CONFIGS.map((cfg) => [cfg.key, cfg.iconKey]),
);

/* ================================================================== */
/*  Domain types                                                       */
/* ================================================================== */

export interface CalendarEvent {
  /** Уникальный идентификатор события */
  id: string;
  /** ID пользователя, которому принадлежит событие */
  userId: string;
  /** Заголовок события */
  title: string;
  /** Необязательное описание */
  description?: string;
  /** Дата в формате ISO (YYYY-MM-DD) */
  date: string;
  /** Время начала (HH:mm) */
  startTime?: string;
  /** Время окончания (HH:mm) */
  endTime?: string;
  /** Тип события (ключ из EVENT_TYPE_CONFIGS) */
  type: EventType;
}

export interface User {
  id: string;
  name: string;
  email: string;
  avatar?: string;
  password: string;
  createdAt: string;
}

export type AuthStatus =
  | "idle"
  | "loading"
  | "authenticated"
  | "error";

/* ================================================================== */
/*  Utility helpers                                                    */
/* ================================================================== */

/** Получить HEX-цвет по ключу типа или ключу цвета */
export function getEventColorHex(key: string): string {
  // Сначала ищем в мета-конфиге типа
  const meta = EVENT_TYPE_META[key];
  if (meta) return meta.colorHex;
  // Затем в палитре по ключу цвета
  if (key in EVENT_COLOR_PALETTE) return EVENT_COLOR_PALETTE[key];
  // Fallback — возвращаем как есть (пользовательский цвет)
  return key;
}
