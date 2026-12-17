/**
 * Демо-данные для календаря.
 *
 * Содержит ~21 событие, распределённых по трём неделям от текущей даты.
 * Используются как fallback при первом запуске и для автономной работы
 * без сервера. При подключении Supabase этот файл заменится на вызовы API.
 */

import { format, addDays } from "date-fns";
import type { CalendarEvent } from "../types";

/* ------------------------------------------------------------------ */
/*  Утилиты                                                            */
/* ------------------------------------------------------------------ */

/**
 * Генерирует ISO-дату (YYYY-MM-DD) относительно todayOffset дней
 * от «сегодня» (по умолчанию — сегодня).
 */
function isoDate(todayOffset: number): string {
  const base = new Date();
  base.setFullYear(2025, 11, 17); // фиксированная дата для стабильности
  base.setDate(base.getDate() + todayOffset);
  return format(base, "yyyy-MM-dd");
}

/* ------------------------------------------------------------------ */
/*  Мок-события                                                        */
/* ------------------------------------------------------------------ */

export const MOCK_EVENTS: CalendarEvent[] = [
  // === Неделя 1 ===
  {
    id: "mock-1",
    userId: "demo-user",
    title: "День рождения Ани",
    date: isoDate(0),
    startTime: "08:00",
    endTime: "10:00",
    type: "birthday",
  },
  {
    id: "mock-2",
    userId: "demo-user",
    title: "Английский язык — Grammar",
    description: "Unit 5, exercises 1–3",
    date: isoDate(0),
    startTime: "12:00",
    endTime: "13:30",
    type: "study",
  },
  {
    id: "mock-3",
    userId: "demo-user",
    title: "Тренировка в зале",
    description: "Верх тела + кардио 30 мин",
    date: isoDate(0),
    startTime: "18:00",
    endTime: "19:30",
    type: "sport",
  },
  {
    id: "mock-4",
    userId: "demo-user",
    title: "Созвон с командой",
    description: "Daily standup 10:00 MSK",
    date: isoDate(1),
    startTime: "07:00",
    endTime: "07:30",
    type: "meeting",
  },
  {
    id: "mock-5",
    userId: "demo-user",
    title: "Приём у стоматолога",
    date: isoDate(2),
    startTime: "15:00",
    endTime: "16:00",
    type: "medical",
  },
  {
    id: "mock-6",
    userId: "demo-user",
    title: "Дедлайн: презентация для клиента",
    description: "Подготовить слайды и репетицию",
    date: isoDate(3),
    startTime: "09:00",
    endTime: "17:00",
    type: "work",
  },
  {
    id: "mock-7",
    userId: "demo-user",
    title: "Поездка в Дубну",
    description: "Командировка на конференцию",
    date: isoDate(4),
    startTime: "06:00",
    endTime: "20:00",
    type: "travel",
  },

  // === Неделя 2 ===
  {
    id: "mock-8",
    userId: "demo-user",
    title: "День рождения Папы",
    date: isoDate(7),
    startTime: "18:00",
    endTime: "21:00",
    type: "birthday",
  },
  {
    id: "mock-9",
    userId: "demo-user",
    title: "Онлайн-курс: React Advanced",
    description: "Лекция 12 — Concurrent Features",
    date: isoDate(8),
    startTime: "19:00",
    endTime: "20:30",
    type: "study",
  },
  {
    id: "mock-10",
    userId: "demo-user",
    title: "Матч по футболу",
    date: isoDate(8),
    startTime: "11:00",
    endTime: "13:00",
    type: "sport",
  },
  {
    id: "mock-11",
    userId: "demo-user",
    title: "Ретроспектива спринта",
    description: "Sprint 14",
    date: isoDate(9),
    startTime: "14:00",
    endTime: "15:00",
    type: "meeting",
  },
  {
    id: "mock-12",
    userId: "demo-user",
    title: "Защита проекта",
    date: isoDate(10),
    startTime: "10:00",
    endTime: "12:00",
    type: "work",
  },
  {
    id: "mock-13",
    userId: "demo-user",
    title: "Запись к врачу",
    date: isoDate(11),
    startTime: "09:00",
    endTime: "10:00",
    type: "medical",
  },
  {
    id: "mock-14",
    userId: "demo-user",
    title: "Ужин с друзьями",
    date: isoDate(11),
    startTime: "19:00",
    endTime: "22:00",
    type: "other",
  },

  // === Неделя 3 ===
  {
    id: "mock-15",
    userId: "demo-user",
    title: "Планирование спринта 15",
    date: isoDate(14),
    startTime: "10:00",
    endTime: "11:30",
    type: "meeting",
  },
  {
    id: "mock-16",
    userId: "demo-user",
    title: "Йога утром",
    description: "Занятие в студии, уровень intermediate",
    date: isoDate(15),
    startTime: "08:00",
    endTime: "09:00",
    type: "sport",
  },
  {
    id: "mock-17",
    userId: "demo-user",
    title: "Чтение книги: Clean Code",
    description: "Главы 6–8",
    date: isoDate(15),
    startTime: "20:00",
    endTime: "21:30",
    type: "study",
  },
  {
    id: "mock-18",
    userId: "demo-user",
    title: "Код-ревью мобильного приложения",
    date: isoDate(16),
    startTime: "11:00",
    endTime: "12:00",
    type: "work",
  },
  {
    id: "mock-19",
    userId: "demo-user",
    title: "Поездка в Москву",
    description: "Выставка технологий",
    date: isoDate(17),
    startTime: "07:00",
    endTime: "19:00",
    type: "travel",
  },
  {
    id: "mock-20",
    userId: "demo-user",
    title: "Занятие по Spanish",
    description: "Разговорный клуб",
    date: isoDate(18),
    startTime: "18:30",
    endTime: "20:00",
    type: "study",
  },
  {
    id: "mock-21",
    userId: "demo-user",
    title: "Финальный демо-день",
    description: "Показ результатов спринта стейкхолдерам",
    date: isoDate(19),
    startTime: "15:00",
    endTime: "17:00",
    type: "meeting",
  },
];
