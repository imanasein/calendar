import type { Database } from "./database.types";
import type { IEventsRepository } from "./eventsApi";
import type { CalendarEvent } from "../types";
import { supabase } from "./supabaseClient";

/** Маппинг между Supabase-формой и CalendarEvent */
type SupabaseEvent = Database["public"]["Tables"]["events"]["Row"];

function toCalendarEvent(row: SupabaseEvent): CalendarEvent {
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
    return (data ?? []).map(toCalendarEvent);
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
    return toCalendarEvent(data);
  }

  async createEvent(event: Omit<CalendarEvent, "id">): Promise<CalendarEvent> {
    const { data, error } = await supabase
      .from("events")
      .insert({
        user_id: event.userId,
        title: event.title,
        description: event.description ?? null,
        date: event.date,
        start_time: event.startTime ?? null,
        end_time: event.endTime ?? null,
        type: event.type,
      })
      .select()
      .single();

    if (error) throw error;
    return toCalendarEvent(data);
  }

  async updateEvent(event: CalendarEvent): Promise<CalendarEvent> {
    const { data, error } = await supabase
      .from("events")
      .update({
        title: event.title,
        description: event.description ?? null,
        date: event.date,
        start_time: event.startTime ?? null,
        end_time: event.endTime ?? null,
        type: event.type,
      })
      .eq("id", event.id)
      .select()
      .single();

    if (error) throw error;
    return toCalendarEvent(data);
  }

  async deleteEvent(eventId: string): Promise<void> {
    const { error } = await supabase
      .from("events")
      .delete()
      .eq("id", eventId);

    if (error) throw error;
  }
}

/** Singleton-экземпляр для импорта в слайсы */
export const supabaseEventsRepo = new SupabaseEventsRepository();
