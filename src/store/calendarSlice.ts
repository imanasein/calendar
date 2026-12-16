import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import { format } from "date-fns";

export interface CalendarState {
  currentDate: string;
  selectedDate: string;
}

const now = new Date();

const initialState: CalendarState = {
  currentDate: now.toISOString(),           // Текущий отображаемый месяц (ISO-строка)
  selectedDate: format(now, "yyyy-MM-dd"),  // Выбранный день (yyyy-MM-dd)
};

const calendarSlice = createSlice({
  name: "calendar",
  initialState,
  reducers: {
    setCurrentDate(state, action: PayloadAction<string>) {
      state.currentDate = action.payload;
    },
    setSelectedDate(state, action: PayloadAction<string>) {
      state.selectedDate = action.payload;
    },
  },
});

export const { setCurrentDate, setSelectedDate } = calendarSlice.actions;
export default calendarSlice.reducer;
