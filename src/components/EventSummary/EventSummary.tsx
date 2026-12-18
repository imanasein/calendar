import { useMemo } from "react";
import { Box, Flex, IconButton, Text } from "@chakra-ui/react";
import { format } from "date-fns";
import { ru } from "date-fns/locale";
import { AnimatePresence, motion } from "framer-motion";
import { getEventColorHex, type CalendarEvent } from "../../types";
import { ChevronDownIcon, ChevronUpIcon } from "../icons/Icons";
import { EventIcon } from "../EventIcon/EventIcon";

interface EventSummaryProps {
  title: string;
  events: CalendarEvent[];
  expanded: boolean;
  onToggle: () => void;
}

/**
 * Сворачиваемый блок "Запланировано на неделе / в месяце".
 * Показывает заголовок + бейдж с общим количеством,
 * по клику разворачивает список событий с анимацией.
 */
export function EventSummary({
  title,
  events,
  expanded,
  onToggle,
}: EventSummaryProps) {
  const sortedEvents = useMemo(
    () => [...events].sort((a, b) => a.date.localeCompare(b.date)),
    [events],
  );

  return (
    <>
      <Flex justify="space-between" align="center" mt={3} mb={3} gap={2}>
        <Flex align="center" gap={7}>
          <Text fontSize="sm" color="fg.muted">
            {title}
          </Text>
          <Box
            as="span"
            fontSize="xs"
            fontWeight="semibold"
            color="white"
            bg="blue.500"
            borderRadius="full"
            px={2}
            py={0.5}
          >
            {events.length}
          </Box>
        </Flex>
        <IconButton
          aria-label="Развернуть список"
          size="sm"
          variant="ghost"
          color="blue.500"
          onClick={onToggle}
        >
          {expanded ? (
            <ChevronUpIcon width="18" height="18" />
          ) : (
            <ChevronDownIcon width="18" height="18" />
          )}
        </IconButton>
      </Flex>

      <AnimatePresence initial={false}>
        {expanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3, ease: "easeInOut" }}
            style={{ overflow: "hidden" }}
          >
            <Flex direction="column" gap={2}>
              {sortedEvents.map((event) => (
                <Flex
                  key={event.id}
                  align="center"
                  gap={3}
                  minH="64px"
                  px={3}
                  py={2}
                  bg="bg.panel"
                  borderWidth="2px"
                  borderColor={getEventColorHex(event.type)}
                  borderRadius="lg"
                >
                  <EventIcon type={event.type} boxSize="1.75rem" />
                  <Box flex="1" minW={0}>
                    <Text fontWeight="semibold" fontSize="sm">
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
                    <Text>
                      {format(new Date(event.date + "T00:00:00"), "d MMM", {
                        locale: ru,
                      })}
                    </Text>
                    <Text>{event.startTime ?? "--:--"}</Text>
                  </Flex>
                </Flex>
              ))}
            </Flex>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
