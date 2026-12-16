import { configureStore } from "@reduxjs/toolkit";
import calendarReducer from "./calendarSlice";
import eventsReducer from "./eventsSlice";
import userReducer from "./userSlice";
import {
  saveCurrentUserId,
  saveEvents,
  saveUsers,
} from "../utils/storage";

export const store = configureStore({
  reducer: {
    calendar: calendarReducer,
    events: eventsReducer,
    user: userReducer,
  },
});

// Синхронизация состояния с localStorage при изменениях
let previousUser = store.getState().user;
let previousEvents = store.getState().events;

store.subscribe(() => {
  const state = store.getState();

  if (state.user !== previousUser) {
    saveUsers(state.user.users);
    saveCurrentUserId(state.user.currentUserId);
    previousUser = state.user;
  }

  if (state.events !== previousEvents) {
    saveEvents(state.events.items);
    previousEvents = state.events;
  }
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
