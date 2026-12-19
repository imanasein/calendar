/* ------------------------------------------------------------------ */
/*  Общие константы приложения                                          */
/* ------------------------------------------------------------------ */

import type { IconProps } from "../components/icons/Icons";
import {
  BookOpenIcon,
  BriefcaseIcon,
  CakeIcon,
  DumbbellIcon,
  HeartPulseIcon,
  PlaneIcon,
  StarIcon,
  UsersIcon,
} from "../components/icons/Icons";
import type { EventType } from "../types";
import type { ComponentType } from "react";

/* ================================================================== */
/*  Цвета событий                                                       */
/* ================================================================== */

/** Палитра цветов. Каждый ключ — название оттенка, значение — HEX. */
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

/* ================================================================== */
/*  Ключи хранилища                                                     */
/* ================================================================== */

export const STORAGE_KEYS = {
  USERS: "calendar.users",
  SESSION: "calendar.session.userId",
  EVENTS: "calendar.events",
} as const;

/* ================================================================== */
/*  Изображения                                                         */
/* ================================================================== */

/** Максимальный размер стороны аватара в пикселях */
export const MAX_AVATAR_SIZE = 256;

/* ================================================================== */
/*  Даты                                                                */
/* ================================================================== */

/** Формат ключа даты: yyyy-MM-dd */
export const DATE_KEY_FORMAT = "yyyy-MM-dd";
/** Неделя начинается с понедельника */
export const WEEK_STARTS_ON = 1 as const;

/* ================================================================== */
/*  Время по умолчанию                                                  */
/* ================================================================== */

/** Время начала события по умолчанию */
export const DEFAULT_START_TIME = "09:00";
/** Время окончания события по умолчанию */
export const DEFAULT_END_TIME = "10:00";
/** Длительность события по умолчанию (в часах) */
export const DEFAULT_DURATION_HOURS = 1;

/* ================================================================== */
/*  Иконки событий                                                      */
/* ================================================================== */

/** Карта иконок по типу события. Используется в EventDialog и EventIcon. */
export const EVENT_ICONS: Record<EventType, ComponentType<IconProps>> = {
  birthday: CakeIcon,
  meeting: UsersIcon,
  study: BookOpenIcon,
  sport: DumbbellIcon,
  work: BriefcaseIcon,
  medical: HeartPulseIcon,
  travel: PlaneIcon,
  other: StarIcon,
};
