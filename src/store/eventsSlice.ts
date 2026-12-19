import {
  createSlice,
  createAsyncThunk,
  type PayloadAction,
} from "@reduxjs/toolkit";
import type { CalendarEvent } from "../types";
import { supabaseEventsRepo } from "../api/supabaseEvents";

export interface EventsState {
  items: CalendarEvent[];
  loading: boolean;
  error: string | null;
}

const initialState: EventsState = {
  items: [],
  loading: false,
  error: null,
};

/** Загрузить события текущего пользователя из Supabase */
export const fetchEvents = createAsyncThunk(
  "events/fetchEvents",
  async (userId: string, { rejectWithValue }) => {
    try {
      return await supabaseEventsRepo.getUserEvents(userId);
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : "Failed to fetch events";
      return rejectWithValue(message);
    }
  },
);

/** Создать событие в Supabase */
export const createEvent = createAsyncThunk(
  "events/createEvent",
  async (event: Omit<CalendarEvent, "id">, { rejectWithValue }) => {
    try {
      return await supabaseEventsRepo.createEvent(event);
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : "Failed to create event";
      return rejectWithValue(message);
    }
  },
);

/** Обновить событие в Supabase */
export const updateEvent = createAsyncThunk(
  "events/updateEvent",
  async (event: CalendarEvent, { rejectWithValue }) => {
    try {
      return await supabaseEventsRepo.updateEvent(event);
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : "Failed to update event";
      return rejectWithValue(message);
    }
  },
);

/** Удалить событие в Supabase */
export const deleteEvent = createAsyncThunk(
  "events/deleteEvent",
  async (eventId: string, { rejectWithValue }) => {
    try {
      await supabaseEventsRepo.deleteEvent(eventId);
      return eventId;
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : "Failed to delete event";
      return rejectWithValue(message);
    }
  },
);

const eventsSlice = createSlice({
  name: "events",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      // Fetch
      .addCase(fetchEvents.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(
        fetchEvents.fulfilled,
        (state, action: PayloadAction<CalendarEvent[]>) => {
          state.loading = false;
          state.items = action.payload;
        },
      )
      .addCase(fetchEvents.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      // Create
      .addCase(
        createEvent.fulfilled,
        (state, action: PayloadAction<CalendarEvent>) => {
          state.items.push(action.payload);
        },
      )
      // Update
      .addCase(
        updateEvent.fulfilled,
        (state, action: PayloadAction<CalendarEvent>) => {
          const index = state.items.findIndex(
            (item) => item.id === action.payload.id,
          );
          if (index !== -1) {
            state.items[index] = action.payload;
          }
        },
      )
      // Delete
      .addCase(
        deleteEvent.fulfilled,
        (state, action: PayloadAction<string>) => {
          state.items = state.items.filter(
            (item) => item.id !== action.payload,
          );
        },
      );
  },
});

export default eventsSlice.reducer;
