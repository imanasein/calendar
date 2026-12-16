import { useEffect, useState } from "react";
import { toDateKey } from "../utils/date";

/** Элемент ответа API Enrico (kayaposoft.com) */
interface EnricoHoliday {
  date: { day: number; month: number; year: number; dayOfWeek: number };
  name: Array<{ lang: string; text: string }>;
  holidayType: string;
}

/** Страна, для которой запрашиваются праздники (Россия) */
const COUNTRY_CODE = "ru";
/** Язык названий праздников */
const LANG = "ru";

/**
 * Праздники по годам кэшируются, чтобы не дёргать API повторно.
 * Значение — карта «yyyy-MM-dd → название праздника».
 */
const holidaysCache = new Map<number, Promise<Map<string, string>>>();

function pad(value: number): string {
  return value.toString().padStart(2, "0");
}

function toKey(parts: { year: number; month: number; day: number }): string {
  return `${parts.year}-${pad(parts.month)}-${pad(parts.day)}`;
}

async function fetchHolidays(year: number): Promise<Map<string, string>> {
  const result = new Map<string, string>();
  try {
    const response = await fetch(
      `https://kayaposoft.com/enrico/json/v3.0/getHolidaysForYear/?year=${year}&country=${COUNTRY_CODE}&holidayType=public_holiday`,
    );
    if (!response.ok) return result;

    const data = (await response.json()) as EnricoHoliday[];
    if (!Array.isArray(data)) return result;

    for (const holiday of data) {
      const name =
        holiday.name.find((item) => item.lang === LANG)?.text ??
        holiday.name[0]?.text;
      if (name) result.set(toKey(holiday.date), name);
    }
  } catch {
    // Сеть недоступна или API ответил ошибкой — просто не показываем праздник
  }
  return result;
}

function getHolidays(year: number): Promise<Map<string, string>> {
  const cached = holidaysCache.get(year);
  if (cached) return cached;

  const request = fetchHolidays(year);
  holidaysCache.set(year, request);
  return request;
}

/**
 * Возвращает название государственного праздника для указанной даты
 * или null, если в этот день праздника нет.
 */
export function useHoliday(date: Date): string | null {
  // Храним и ключ даты, чтобы при её смене не показывать устаревшее значение
  const [result, setResult] = useState<{
    key: string;
    holiday: string | null;
  } | null>(null);
  const year = date.getFullYear();
  const dateKey = toDateKey(date);

  useEffect(() => {
    let active = true;

    getHolidays(year).then((holidays) => {
      if (!active) return;
      setResult({ key: dateKey, holiday: holidays.get(dateKey) ?? null });
    });

    return () => {
      active = false;
    };
  }, [year, dateKey]);

  return result && result.key === dateKey ? result.holiday : null;
}
