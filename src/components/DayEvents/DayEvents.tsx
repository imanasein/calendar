import { Box, Button, Flex, Heading, Text } from "@chakra-ui/react";
import { format } from "date-fns";
import { ru } from "date-fns/locale";
import type { CalendarEvent } from "../../types";
import { EventList } from "../EventList/EventList";
import { PlusIcon } from "../icons/Icons";

interface DayEventsProps {
  selectedDate: Date;
  holiday: string | null;
  dayEvents: CalendarEvent[];
  onAddEvent: () => void;
  onDeleteEvent: (id: string) => void;
}

/**
 * Блок: заголовок даты + праздник + список событий дня.
 */
export function DayEvents({
  selectedDate,
  holiday,
  dayEvents,
  onAddEvent,
  onDeleteEvent,
}: DayEventsProps) {
  return (
    <>
      <Heading size="md" textAlign="center" textTransform="capitalize">
        {format(selectedDate, "d MMMM yyyy", { locale: ru })}
      </Heading>

      {holiday && (
        <Text
          mt={1}
          textAlign="center"
          fontSize="sm"
          fontWeight="medium"
          color="blue.solid"
        >
          🎉 {holiday}
        </Text>
      )}

      <Flex justify="space-between" align="center" mt={3} mb={3} gap={2}>
        <Text fontSize="sm" color="fg.muted">
          {dayEvents.length === 0
            ? "Сегодня ничего не запланировано"
            : "Сегодня запланировано"}
        </Text>
        <Button
          size="sm"
          colorPalette="blue"
          onClick={onAddEvent}
          flexShrink={0}
        >
          <PlusIcon />
          Добавить
        </Button>
      </Flex>

      <EventList events={dayEvents} onDelete={onDeleteEvent} />
    </>
  );
}
