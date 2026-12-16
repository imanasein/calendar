import { Box, Flex, IconButton, Text } from "@chakra-ui/react";
import { getEventColorHex, type CalendarEvent } from "../../types";
import { EventIcon } from "../EventIcon/EventIcon";
import { TrashIcon } from "../icons/Icons";

interface EventListProps {
  events: CalendarEvent[];
  onDelete: (id: string) => void;
}

/**
 * Ежедневник: список событий дня.
 * Каждое событие — прямоугольник во всю ширину высотой в две строки:
 * слева иконка типа, по центру название, справа время начала и окончания.
 */
export function EventList({ events, onDelete }: EventListProps) {
  if (events.length === 0) {
    return null;
  }

  return (
    <Flex direction="column" gap={2}>
      {events.map((event) => (
        <Flex
          key={event.id}
          align="center"
          gap={3}
          minH="64px"
          px={3}
          py={2}
          bg="bg.panel"
          borderWidth="2px"
          borderColor={getEventColorHex(event.color)}
          borderRadius="lg"
        >
          <EventIcon type={event.type} boxSize="1.75rem" />

          <Box flex="1" minW={0}>
            <Text
              fontWeight="semibold"
              fontSize="sm"
              overflow="hidden"
              whiteSpace="nowrap"
              textOverflow="ellipsis"
            >
              {event.title}
            </Text>
            {event.description && (
              <Text
                fontSize="xs"
                color="fg.muted"
                overflow="hidden"
                whiteSpace="nowrap"
                textOverflow="ellipsis"
              >
                {event.description}
              </Text>
            )}
          </Box>

          <Flex
            direction="column"
            align="flex-end"
            flexShrink={0}
            fontSize="sm"
            color="fg.muted"
            lineHeight="1.25"
          >
            <Text>{event.startTime ?? "--:--"}</Text>
            <Text>{event.endTime ?? "--:--"}</Text>
          </Flex>

          <IconButton
            aria-label="Удалить событие"
            size="xs"
            variant="ghost"
            colorPalette="red"
            onClick={() => onDelete(event.id)}
          >
            <TrashIcon width="16" height="16" />
          </IconButton>
        </Flex>
      ))}
    </Flex>
  );
}
