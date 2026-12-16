import { createSlice, nanoid, type PayloadAction } from "@reduxjs/toolkit";
import { format } from "date-fns";
import type { CalendarEvent } from "../types";
import { loadEvents } from "../utils/storage";

export interface EventsState {
  items: CalendarEvent[];
}

/** Демонстрационные события текущего дня для демо-аккаунта */
function buildDemoEvents(): CalendarEvent[] {
  const dateKey = format(new Date(), "yyyy-MM-dd");
  return [
    {
      id: "demo-1",
      userId: "demo-user",
      title: "День рождения Ани",
      date: dateKey,
      startTime: "08:00",
      endTime: "10:00",
      type: "birthday",
      color: "coral",
    },
    {
      id: "demo-2",
      userId: "demo-user",
      title: "Английский язык",
      date: dateKey,
      startTime: "12:00",
      endTime: "13:30",
      type: "study",
      color: "lavender",
    },
    {
      id: "demo-3",
      userId: "demo-user",
      title: "Тренировка в зале",
      date: dateKey,
      startTime: "18:00",
      endTime: "19:30",
      type: "sport",
      color: "leaf",
    },
  ];
}

function getInitialItems(): CalendarEvent[] {
  const stored = loadEvents();
  return stored.length > 0 ? stored : buildDemoEvents();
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
      const index = state.items.findIndex((item) => item.id === action.payload.id);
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
