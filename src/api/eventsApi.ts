/**
 * API-слой для работы с событиями календаря.
 *
 * Определяет единый интерфейс IEventsRepository и реализует его через
 * локальные моковые данные. При подключении Supabase достаточно будет
 * заменить реализацию MockEventsRepository на SupabaseEventsRepository,
 * не трогая остальной код.
 *
 * ======================================================================
 *  Миграция на Supabase (будущий этап)
 * ======================================================================
 *
 *  1. Создать src/api/supabaseEvents.ts с реализацией IEventsRepository,
 *     использующей @supabase/supabase-js.
 *
 *  2. В src/store/eventsSlice.ts заменить импорт:
 *
 *       import { eventsRepo } from "../api/eventsApi";
 *
 *     на:
 *
 *       import { supabaseEventsRepo } from "../api/supabaseEvents";
 *
 *  3. В src/store/index.ts убрать subscribe-синхронизацию с localStorage
 *     и делегировать персистентность Supabase.
 */

import { nanoid } from "@reduxjs/toolkit";
import type { CalendarEvent } from "../types";
import { MOCK_EVENTS } from "../data/mocks";

/* ------------------------------------------------------------------ */
/*  Интерфейс репозитория событий                                      */
/* ------------------------------------------------------------------ */

/**
 * Единый контракт для всех источников данных (моки, Supabase, REST, GraphQL…).
 *
 * Все методы асинхронны — это упрощает замену реализации и позволяет
 * в будущем добавить реальные HTTP-запросы без изменения вызывающего кода.
 */
export interface IEventsRepository {
  /** Получить все события конкретного пользователя */
  getUserEvents(userId: string): Promise<CalendarEvent[]>;

  /** Получить одно событие по ID (для редактирования) */
  getEventById(eventId: string): Promise<CalendarEvent | undefined>;

  /** Создать новое событие */
  createEvent(event: Omit<CalendarEvent, "id">): Promise<CalendarEvent>;

  /** Обновить существующее событие */
  updateEvent(event: CalendarEvent): Promise<CalendarEvent>;

  /** Удалить событие по ID */
  deleteEvent(eventId: string): Promise<void>;
}

/* ------------------------------------------------------------------ */
/*  Моковая реализация                                                 */
/* ------------------------------------------------------------------ */

/**
 * Имитация асинхронного хранилища.
 *
 * Использует локальный массив + setTimeout для имитации задержки сети.
 * В реальном приложении здесь будут HTTP-запросы к Supabase.
 */
class MockEventsRepository implements IEventsRepository {
  /** Внутреннее хранилище (глубокая копия MOCK_EVENTS при инициализации) */
  private events: CalendarEvent[];

  constructor() {
    this.events = structuredClone(MOCK_EVENTS);
  }

  /** Имитация задержки сети (200–600 мс) */
  private async delay(): Promise<void> {
    await new Promise((resolve) =>
      setTimeout(resolve, 200 + Math.random() * 400),
    );
  }

  async getUserEvents(userId: string): Promise<CalendarEvent[]> {
    await this.delay();
    return this.events.filter((e) => e.userId === userId);
  }

  async getEventById(eventId: string): Promise<CalendarEvent | undefined> {
    await this.delay();
    return this.events.find((e) => e.id === eventId);
  }

  async createEvent(
    event: Omit<CalendarEvent, "id">,
  ): Promise<CalendarEvent> {
    await this.delay();
    const newEvent: CalendarEvent = { ...event, id: nanoid() };
    this.events.push(newEvent);
    return newEvent;
  }

  async updateEvent(event: CalendarEvent): Promise<CalendarEvent> {
    await this.delay();
    const index = this.events.findIndex((e) => e.id === event.id);
    if (index === -1) {
      throw new Error(`Event not found: ${event.id}`);
    }
    this.events[index] = event;
    return event;
  }

  async deleteEvent(eventId: string): Promise<void> {
    await this.delay();
    const index = this.events.findIndex((e) => e.id === eventId);
    if (index === -1) {
      throw new Error(`Event not found: ${eventId}`);
    }
    this.events.splice(index, 1);
  }
}

/* ------------------------------------------------------------------ */
/*  Singleton-экземпляр                                                */
/* ------------------------------------------------------------------ */

/**
 * Единственный экземпляр репозитория.
 *
 * Все компоненты и слайсы получают доступ через этот объект.
 * Для замены на Supabase достаточно переопределить эту переменную.
 */
export const eventsRepo: IEventsRepository = new MockEventsRepository();
