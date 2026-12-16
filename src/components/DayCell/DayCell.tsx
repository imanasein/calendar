import { Box, Flex, Text } from "@chakra-ui/react";
import { getEventColorHex, type CalendarEvent } from "../../types";

interface DayCellProps {
  dayNumber: string;
  isCurrentMonth: boolean;
  isSelected: boolean;
  isToday: boolean;
  events: CalendarEvent[];
  /** Показывать ли метки событий (скрыто для неавторизованных) */
  showEvents: boolean;
  onSelect: () => void;
}

/** Максимальное количество точек-индикаторов событий в ячейке */
const MAX_DOTS = 3;

export function DayCell({
  dayNumber,
  isCurrentMonth,
  isSelected,
  isToday,
  events,
  showEvents,
  onSelect,
}: DayCellProps) {
  const visibleDots = events.slice(0, MAX_DOTS);

  return (
    <Box
      role="button"
      tabIndex={0}
      onClick={onSelect}
      onKeyDown={(e) => {
        if (e.key === "Enter") {
          e.preventDefault();
          onSelect();
        }
      }}
      position="relative"
      display="flex"
      flexDirection="column"
      alignItems="center"
      justifyContent="center"
      aspectRatio={1}
      borderWidth={isSelected ? "2px" : "1px"}
      borderColor={isSelected ? "blue.solid" : "border.subtle"}
      borderRadius="lg"
      bg={isSelected ? "blue.subtle" : "bg.panel"}
      p={1}
      cursor="pointer"
      opacity={isCurrentMonth ? 1 : 0.45}
      transition="background 0.15s ease, border-color 0.15s ease"
      _hover={{
        bg: isSelected ? "blue.muted" : "bg.muted",
      }}
    >
      <Text
        fontSize="sm"
        fontWeight={isSelected || isToday ? "bold" : "medium"}
        color={isToday && !isSelected ? "white" : "fg"}
        bg={isToday && !isSelected ? "blue.solid" : "transparent"}
        borderRadius="full"
        boxSize={isToday && !isSelected ? "28px" : "22px"}
        textAlign="center"
        lineHeight={isToday && !isSelected ? "28px" : "22px"}
        flexShrink={0}
        transform={isSelected ? "scale(1.3)" : "none"}
        transition="transform 0.15s ease"
      >
        {dayNumber}
      </Text>

      {showEvents && visibleDots.length > 0 && (
        <Flex
          position="absolute"
          bottom={1}
          left={0}
          right={0}
          justify="center"
          align="center"
          gap={1}
          wrap="nowrap"
        >
          {visibleDots.map((event) => (
            <Box
              key={event.id}
              boxSize="6px"
              borderRadius="full"
              bg={getEventColorHex(event.color)}
              flexShrink={0}
            />
          ))}
        </Flex>
      )}
    </Box>
  );
}
