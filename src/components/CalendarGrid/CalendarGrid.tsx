import { Box, Grid } from "@chakra-ui/react";
import type { CalendarEvent } from "../../types";
import {
  getDayNumber,
  getMonthDays,
  getWeekDayLabels,
  isSameDay,
  isSameMonth,
  isToday,
  toDateKey,
} from "../../utils/date";
import { DayCell } from "../DayCell/DayCell";

interface CalendarGridProps {
  currentDate: Date;
  selectedDate: Date;
  events: CalendarEvent[];
  /** Показывать ли метки событий в ячейках */
  showEvents: boolean;
  onSelectDate: (date: Date) => void;
}

export function CalendarGrid({
  currentDate,
  selectedDate,
  events,
  showEvents,
  onSelectDate,
}: CalendarGridProps) {
  const days = getMonthDays(currentDate);
  const weekDays = getWeekDayLabels();

  return (
    <Box>
      <Grid templateColumns="repeat(7, 1fr)" gap={1} mb={1}>
        {weekDays.map((label, index) => (
          <Box
            key={label}
            textAlign="center"
            py={1}
            fontSize="xs"
            fontWeight="semibold"
            color={index >= 5 ? "red.solid" : "fg.muted"}
            textTransform="uppercase"
          >
            {label}
          </Box>
        ))}
      </Grid>
      <Grid templateColumns="repeat(7, 1fr)" gap={1}>
        {days.map((day) => {
          const key = toDateKey(day);
          return (
            <DayCell
              key={key}
              dayNumber={getDayNumber(day)}
              isCurrentMonth={isSameMonth(day, currentDate)}
              isSelected={isSameDay(day, selectedDate)}
              isToday={isToday(day)}
              events={events.filter((event) => event.date === key)}
              showEvents={showEvents}
              onSelect={() => onSelectDate(day)}
            />
          );
        })}
      </Grid>
    </Box>
  );
}
