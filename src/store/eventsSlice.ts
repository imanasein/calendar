import { createSlice, nanoid, type PayloadAction } from "@reduxjs/toolkit";
import type { CalendarEvent } from "../types";
import { loadEvents } from "../utils/storage";
import { MOCK_EVENTS } from "../data/mocks";

export interface EventsState {
  items: CalendarEvent[];
}

/**
 * Начальные данные: сначала пробуем localStorage,
 * затем — моковые данные из src/data/mocks.ts.
 */
function getInitialItems(): CalendarEvent[] {
  const stored = loadEvents();
  return stored.length > 0 ? stored : MOCK_EVENTS;
}

const initialState: EventsState = {
  items: getInitialItems(),
};

const eventsSlice = createSlice({
  name: "events",
  initialState,
  reducers: {
    addEvent: {
      reducer(state, action: PayloadAction<CalendarEvent>) {
        state.items.push(action.payload);
      },
      prepare(event: Omit<CalendarEvent, "id">) {
        return { payload: { ...event, id: nanoid() } };
      },
    },
    updateEvent(state, action: PayloadAction<CalendarEvent>) {
      const index = state.items.findIndex(
        (item) => item.id === action.payload.id,
      );
      if (index !== -1) {
        state.items[index] = action.payload;
      }
    },
    removeEvent(state, action: PayloadAction<string>) {
      state.items = state.items.filter((item) => item.id !== action.payload);
    },
  },
});

export const { addEvent, updateEvent, removeEvent } = eventsSlice.actions;
export default eventsSlice.reducer;
