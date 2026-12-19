import type { Database } from "./database.types";
import type { IEventsRepository } from "./eventsApi";
import type { CalendarEvent } from "../types";
import { supabase } from "./supabaseClient";

type EventsTable = Database["public"]["Tables"]["events"];
type EventRow = EventsTable["Row"];
type EventInsert = EventsTable["Insert"];
type EventUpdate = EventsTable["Update"];

function toCalendarEvent(row: EventRow): CalendarEvent {
  return {
    id: row.id,
    userId: row.user_id,
    title: row.title,
    description: row.description ?? undefined,
    date: row.date,
    startTime: row.start_time ?? undefined,
    endTime: row.end_time ?? undefined,
    type: row.type as CalendarEvent["type"],
  };
}

/**
 * Реализация IEventsRepository через Supabase.
 *
 * Все данные пользовательские (user_id), RLS на стороне PostgreSQL
 * гарантирует, что каждый пользователь видит только свои события.
 */
export class SupabaseEventsRepository implements IEventsRepository {
  async getUserEvents(userId: string): Promise<CalendarEvent[]> {
    const { data, error } = await supabase
      .from("events")
      .select("*")
      .eq("user_id", userId)
      .order("date", { ascending: true })
      .order("start_time", { ascending: true, nullsFirst: false });

    if (error) throw error;
    return ((data ?? []) as EventRow[]).map(toCalendarEvent);
  }

  async getEventById(eventId: string): Promise<CalendarEvent | undefined> {
    const { data, error } = await supabase
      .from("events")
      .select("*")
      .eq("id", eventId)
      .single();

    if (error) {
      if (error.code === "PGRST116") return undefined;
      throw error;
    }
    return toCalendarEvent(data as EventRow);
  }

  async createEvent(event: Omit<CalendarEvent, "id">): Promise<CalendarEvent> {
    const payload: EventInsert = {
      user_id: event.userId,
      title: event.title,
      description: event.description ?? null,
      date: event.date,
      start_time: event.startTime ?? null,
      end_time: event.endTime ?? null,
      type: event.type,
    };

    const { data, error } = await supabase
      .from("events")
      .insert(payload as never)
      .select()
      .single();

    if (error) throw error;
    return toCalendarEvent(data as EventRow);
  }

  async updateEvent(event: CalendarEvent): Promise<CalendarEvent> {
    const payload: EventUpdate = {
      title: event.title,
      description: event.description ?? null,
      date: event.date,
      start_time: event.startTime ?? null,
      end_time: event.endTime ?? null,
      type: event.type,
    };

    const { data, error } = await supabase
      .from("events")
      .update(payload as never)
      .eq("id", event.id)
      .select()
      .single();

    if (error) throw error;
    return toCalendarEvent(data as EventRow);
  }

  async deleteEvent(eventId: string): Promise<void> {
    const { error } = await supabase.from("events").delete().eq("id", eventId);

    if (error) throw error;
  }
}

/** Singleton-экземпляр для импорта в слайсы */
export const supabaseEventsRepo = new SupabaseEventsRepository();
