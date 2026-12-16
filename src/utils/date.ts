import {
  addDays,
  addMonths,
  eachDayOfInterval,
  endOfMonth,
  endOfWeek,
  format,
  isSameDay,
  isSameMonth,
  isToday,
  startOfMonth,
  startOfWeek,
  subMonths,
} from "date-fns";
import { ru } from "date-fns/locale";

export const DATE_KEY_FORMAT = "yyyy-MM-dd";
/** Неделя начинается с понедельника */
export const WEEK_STARTS_ON = 1 as const;

/** Преобразует дату в ключ вида yyyy-MM-dd */
export function toDateKey(date: Date): string {
  return format(date, DATE_KEY_FORMAT);
}

/** Преобразует ключ yyyy-MM-dd в локальную дату */
export function fromDateKey(key: string): Date {
  const [year, month, day] = key.split("-").map(Number);
  return new Date(year, month - 1, day);
}

/** Возвращает все дни, покрывающие месяц (включая соседние недели) */
export function getMonthDays(date: Date): Date[] {
  const start = startOfWeek(startOfMonth(date), { weekStartsOn: WEEK_STARTS_ON });
  const end = endOfWeek(endOfMonth(date), { weekStartsOn: WEEK_STARTS_ON });
  return eachDayOfInterval({ start, end });
}

/** Заголовок месяца, например "декабрь 2026" */
export function getMonthTitle(date: Date): string {
  return format(date, "LLLL yyyy", { locale: ru });
}

/** Короткие названия дней недели: ["пн", "вт", ...] */
export function getWeekDayLabels(): string[] {
  const base = startOfWeek(new Date(), { weekStartsOn: WEEK_STARTS_ON });
  return Array.from({ length: 7 }, (_, index) =>
    format(addDays(base, index), "EEEEEE", { locale: ru }),
  );
}

/** Число дня месяца */
export function getDayNumber(date: Date): string {
  return format(date, "d");
}

export { addMonths, subMonths, isSameDay, isSameMonth, isToday, format };
