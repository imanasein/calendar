import { useMemo, useState } from "react";
import {
  Box,
  Button,
  Flex,
  Heading,
  IconButton,
  Image,
  Text,
} from "@chakra-ui/react";
import { format } from "date-fns";
import { ru } from "date-fns/locale";
import { useNavigate } from "react-router-dom";
import { useAppDispatch, useAppSelector } from "../store/hooks";
import { setCurrentDate, setSelectedDate } from "../store/calendarSlice";
import { addEvent, removeEvent } from "../store/eventsSlice";
import {
  selectAllEvents,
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
import { EventList } from "../components/EventList/EventList";
import { EventDialog } from "../components/EventDialog/EventDialog";
import { BottomNav } from "../components/BottomNav/BottomNav";
import { useHoliday } from "../hooks/useHoliday";
import { PlusIcon, UserIcon } from "../components/icons/Icons";

export function HomePage() {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();

  const currentDateIso = useAppSelector((state) => state.calendar.currentDate);
  const selectedDateKey = useAppSelector((state) => state.calendar.selectedDate);
  const allEvents = useAppSelector(selectAllEvents);
  const userEvents = useAppSelector(selectUserEvents);
  const currentUser = useAppSelector(selectCurrentUser);
  const currentUserId = useAppSelector(selectCurrentUserId);
  const isAuthenticated = useAppSelector(selectIsAuthenticated);

  const [dialogOpen, setDialogOpen] = useState(false);
  // Ключ перемонтирования формы — сбрасывает поля при каждом открытии
  const [formKey, setFormKey] = useState(0);

  const currentDate = useMemo(() => new Date(currentDateIso), [currentDateIso]);
  const selectedDate = useMemo(
    () => fromDateKey(selectedDateKey),
    [selectedDateKey],
  );

  // Название праздника для выбранной даты (из публичного API)
  const holiday = useHoliday(selectedDate);

  const dayEvents = useMemo(
    () => userEvents.filter((event) => event.date === selectedDateKey),
    [userEvents, selectedDateKey],
  );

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

  const handleAddEvent = (event: Omit<CalendarEvent, "id">) => {
    dispatch(addEvent(event));
    dispatch(setSelectedDate(event.date));
  };

  const handleDeleteEvent = (id: string) => {
    dispatch(removeEvent(id));
  };

  return (
    <Box minH="100vh" bg="bg.subtle" pb="140px">
      <Box maxW="520px" mx="auto" px={4} pt={5}>
        <Flex justify="space-between" align="center" mb={4} gap={2}>
          {currentUser ? (
            <Flex align="center" gap={2} minW={0}>
              <Box
                boxSize="32px"
                borderRadius="full"
                overflow="hidden"
                bg="blue.subtle"
                color="blue.fg"
                display="flex"
                alignItems="center"
                justifyContent="center"
                flexShrink={0}
              >
                {currentUser.avatar ? (
                  currentUser.avatar.startsWith("data:") ? (
                    <Image
                      src={currentUser.avatar}
                      alt="Аватар"
                      boxSize="100%"
                      objectFit="cover"
                    />
                  ) : (
                    <Text fontSize="xl" lineHeight="1">
                      {currentUser.avatar}
                    </Text>
                  )
                ) : (
                  <Text fontSize="sm" fontWeight="bold">
                    {currentUser.name.trim().charAt(0).toUpperCase() || "?"}
                  </Text>
                )}
              </Box>
              <Text
                fontWeight="semibold"
                overflow="hidden"
                whiteSpace="nowrap"
                textOverflow="ellipsis"
                minW={0}
              >
                {currentUser.name}
              </Text>
            </Flex>
          ) : (
            <Text fontWeight="semibold">Гость</Text>
          )}

          {currentUser ? (
            <IconButton
              aria-label="Профиль пользователя"
              title="Профиль пользователя"
              colorPalette="blue"
              variant="solid"
              size="sm"
              borderRadius="full"
              boxShadow="sm"
              flexShrink={0}
              onClick={() => navigate("/profile")}
            >
              <UserIcon width="20" height="20" />
            </IconButton>
          ) : (
            <Button
              size="sm"
              variant="outline"
              colorPalette="blue"
              flexShrink={0}
              onClick={() => navigate("/login")}
            >
              Войти
            </Button>
          )}
        </Flex>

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
            showEvents={isAuthenticated}
            onSelectDate={handleSelectDate}
          />
        </Box>

        <Box mt={6}>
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
            {isAuthenticated && (
              <Button
                size="sm"
                colorPalette="blue"
                onClick={openDialog}
                flexShrink={0}
              >
                <PlusIcon />
                Добавить
              </Button>
            )}
          </Flex>

          {isAuthenticated ? (
            <EventList events={dayEvents} onDelete={handleDeleteEvent} />
          ) : (
            <Box
              bg="bg.panel"
              borderWidth="1px"
              borderColor="border.subtle"
              borderStyle="dashed"
              borderRadius="lg"
              p={6}
              textAlign="center"
            >
              <Text color="fg.muted" mb={3}>
                Войдите, чтобы видеть и добавлять события
              </Text>
              <Button colorPalette="blue" onClick={() => navigate("/login")}>
                Войти
              </Button>
            </Box>
          )}
        </Box>
      </Box>

      <BottomNav onAdd={openDialog} />

      {isAuthenticated && currentUserId && (
        <EventDialog
          key={formKey}
          open={dialogOpen}
          onOpenChange={setDialogOpen}
          userId={currentUserId}
          defaultDate={selectedDateKey}
          onSubmit={handleAddEvent}
        />
      )}
    </Box>
  );
}
