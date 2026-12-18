import { configureStore } from "@reduxjs/toolkit";
import calendarReducer from "./calendarSlice";
import eventsReducer from "./eventsSlice";
import userReducer from "./userSlice";

export const store = configureStore({
  reducer: {
    calendar: calendarReducer,
    events: eventsReducer,
    user: userReducer,
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
