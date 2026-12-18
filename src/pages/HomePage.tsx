import { useEffect, useMemo, useState } from "react";
import { Text, Box, Button, Flex } from "@chakra-ui/react";
import {
  startOfWeek,
  endOfWeek,
  endOfMonth,
  isAfter,
  isSameMonth,
} from "date-fns";
import { useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "../store/hooks";
import { setCurrentDate, setSelectedDate } from "../store/calendarSlice";
import {
  fetchEvents,
  createEvent,
  deleteEvent,
  type EventsState,
} from "../store/eventsSlice";
import {
  selectCurrentUser,
  selectCurrentUserId,
  selectIsAuthenticated,
  selectUserEvents,
} from "../store/selectors";
import type { CalendarEvent } from "../types";
import {
  addMonths,
  fromDateKey,
  getMonthTitle,
  subMonths,
  toDateKey,
} from "../utils/date";
import { Header } from "../components/Header/Header";
import { CalendarGrid } from "../components/CalendarGrid/CalendarGrid";
import { EventDialog } from "../components/EventDialog/EventDialog";
import { useHoliday } from "../hooks/useHoliday";
import { UserHeader } from "../components/UserHeader/UserHeader";
import { DayEvents } from "../components/DayEvents/DayEvents";
import { EventSummary } from "../components/EventSummary/EventSummary";

export function HomePage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const currentDateIso = useSelector((state) => state.calendar.currentDate);
  const selectedDateKey = useSelector((state) => state.calendar.selectedDate);
  const userEvents = useSelector(selectUserEvents);
  const currentUser = useSelector(selectCurrentUser);
  const currentUserId = useSelector(selectCurrentUserId);
  const isAuthenticated = useSelector(selectIsAuthenticated);
  const eventsLoading = useSelector(
    (state: { events: EventsState }) => state.events.loading,
  );

  const [dialogOpen, setDialogOpen] = useState(false);
  const [formKey, setFormKey] = useState(0);
  const [weekExpanded, setWeekExpanded] = useState(false);
  const [monthExpanded, setMonthExpanded] = useState(false);

  const currentDate = useMemo(() => new Date(currentDateIso), [currentDateIso]);
  const selectedDate = useMemo(
    () => fromDateKey(selectedDateKey),
    [selectedDateKey],
  );

  const holiday = useHoliday(selectedDate);

  const dayEvents = useMemo(
    () => userEvents.filter((event) => event.date === selectedDateKey),
    [userEvents, selectedDateKey],
  );

  // События на оставшиеся дни текущей недели
  const weekEvents = useMemo(() => {
    const selected = fromDateKey(selectedDateKey);
    const weekStart = startOfWeek(selected, { weekStartsOn: 1 });
    const weekEnd = endOfWeek(selected, { weekStartsOn: 1 });

    return userEvents
      .filter((event) => {
        const eventDate = fromDateKey(event.date);
        return (
          isAfter(eventDate, selected) &&
          eventDate >= weekStart &&
          eventDate <= weekEnd
        );
      })
      .sort((a, b) => a.date.localeCompare(b.date));
  }, [userEvents, selectedDateKey]);

  // События на оставшиеся дни текущего месяца
  const monthEvents = useMemo(() => {
    const selected = fromDateKey(selectedDateKey);
    const monthEnd = endOfMonth(selected);

    return userEvents
      .filter((event) => {
        const eventDate = fromDateKey(event.date);
        return (
          isAfter(eventDate, selected) &&
          isSameMonth(eventDate, selected) &&
          eventDate <= monthEnd
        );
      })
      .sort((a, b) => a.date.localeCompare(b.date));
  }, [userEvents, selectedDateKey]);

  // Загрузка событий при авторизации
  useEffect(() => {
    if (currentUserId) {
      dispatch(fetchEvents(currentUserId));
    }
  }, [currentUserId, dispatch]);

  const openDialog = () => {
    setFormKey((key) => key + 1);
    setDialogOpen(true);
  };

  const handleSelectDate = (date: Date) => {
    dispatch(setSelectedDate(toDateKey(date)));
  };

  const handlePrev = () => {
    dispatch(setCurrentDate(subMonths(currentDate, 1).toISOString()));
  };

  const handleNext = () => {
    dispatch(setCurrentDate(addMonths(currentDate, 1).toISOString()));
  };

  const handleAddEvent = async (event: Omit<CalendarEvent, "id">) => {
    await dispatch(createEvent(event));
    dispatch(setSelectedDate(event.date));
    setDialogOpen(false);
  };

  const handleDeleteEvent = async (id: string) => {
    await dispatch(deleteEvent(id));
  };

  return (
    <Box minH="100vh" bg="bg.subtle" pb="140px">
      <Box maxW="520px" mx="auto" px={4} pt={5}>
        {/* Шапка: аватар или кнопка входа */}
        <Flex justify="space-between" align="center" mb={4} gap={2}>
          <UserHeader
            currentUser={currentUser}
            onLogin={() => navigate("/login")}
            onProfileClick={() => navigate("/profile")}
          />
          {currentUser && <Box flex={1} />}
        </Flex>

        {/* Календарь */}
        <Box
          bg="bg.panel"
          borderWidth="1px"
          borderColor="border.subtle"
          borderRadius="lg"
          p={3}
          shadow="sm"
        >
          <Header
            title={getMonthTitle(currentDate)}
            onPrev={handlePrev}
            onNext={handleNext}
          />
          <CalendarGrid
            currentDate={currentDate}
            selectedDate={selectedDate}
            events={userEvents}
            onSelectDate={handleSelectDate}
          />
        </Box>

        {/* Контент: авторизован / не авторизован */}
        {!isAuthenticated ? (
          <Box
            bg="bg.panel"
            borderWidth="1px"
            borderColor="border.subtle"
            borderStyle="dashed"
            borderRadius="lg"
            p={6}
            textAlign="center"
            mt={6}
          >
            <Text color="fg.muted" mb={3}>
              Для просмотра мероприятий войдите в профиль
            </Text>
            <Button colorPalette="blue" onClick={() => navigate("/login")}>
              Войти
            </Button>
          </Box>
        ) : (
          <Box mt={6}>
            <DayEvents
              selectedDate={selectedDate}
              holiday={holiday}
              dayEvents={dayEvents}
              onAddEvent={openDialog}
              onDeleteEvent={handleDeleteEvent}
            />

            <EventSummary
              title="Запланировано на этой неделе"
              events={weekEvents}
              expanded={weekExpanded}
              onToggle={() => setWeekExpanded((prev) => !prev)}
            />

            <EventSummary
              title="Запланировано в этом месяце"
              events={monthEvents}
              expanded={monthExpanded}
              onToggle={() => setMonthExpanded((prev) => !prev)}
            />
          </Box>
        )}
      </Box>

      <EventDialog
        key={formKey}
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        userId={currentUserId!}
        defaultDate={selectedDateKey}
        onSubmit={handleAddEvent}
      />
    </Box>
  );
}
