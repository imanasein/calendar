import { useState } from "react";
import {
  Box,
  Button,
  Dialog,
  Flex,
  Input,
  Portal,
  Text,
  Textarea,
} from "@chakra-ui/react";
import {
  EVENT_COLOR_HEX,
  EVENT_TYPE_META,
  EVENT_TYPES,
  type CalendarEvent,
  type EventType,
} from "../../types";
import {
  BookOpenIcon,
  BriefcaseIcon,
  CakeIcon,
  DumbbellIcon,
  HeartPulseIcon,
  PlaneIcon,
  StarIcon,
  UsersIcon,
  type IconProps,
} from "../icons/Icons";

const ICONS: Record<EventType, (props: IconProps) => JSX.Element> = {
  birthday: CakeIcon,
  meeting: UsersIcon,
  study: BookOpenIcon,
  sport: DumbbellIcon,
  work: BriefcaseIcon,
  medical: HeartPulseIcon,
  travel: PlaneIcon,
  other: StarIcon,
};

interface EventDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  userId: string;
  defaultDate: string;
  onSubmit: (event: Omit<CalendarEvent, "id">) => void;
}

/** Двузначное представление числа */
function pad(value: number): string {
  return value.toString().padStart(2, "0");
}

/** Прибавляет часы к времени HH:mm (с переходом через сутки) */
function addHours(time: string, hours: number): string {
  const [h, m] = time.split(":").map(Number);
  if (!Number.isFinite(h) || !Number.isFinite(m)) return time;
  const total = (((h * 60 + m + hours * 60) % 1440) + 1440) % 1440;
  return `${pad(Math.floor(total / 60))}:${pad(total % 60)}`;
}

/** Диалог создания нового события с выбором типа (иконки) */
export function EventDialog({
  open,
  onOpenChange,
  userId,
  defaultDate,
  onSubmit,
}: EventDialogProps) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [date, setDate] = useState(defaultDate);
  const [startTime, setStartTime] = useState("09:00");
  const [endTime, setEndTime] = useState("10:00");
  const [startDraft, setStartDraft] = useState("09:00");
  const [endDraft, setEndDraft] = useState("10:00");
  const [type, setType] = useState<EventType>("meeting");

  // Фиксация начала: окончание автоматически сдвигается на +1 час
  const handleStartConfirm = () => {
    setStartTime(startDraft);
    const nextEnd = addHours(startDraft, 1);
    setEndTime(nextEnd);
    setEndDraft(nextEnd);
  };

  // Фиксация окончания выбранным значением
  const handleEndConfirm = () => {
    setEndTime(endDraft);
  };

  // Форма инициализируется значениями по умолчанию. Родитель перемонтирует
  // диалог через key при каждом открытии — состояние сбрасывается автоматически.
  const handleSubmit = () => {
    if (!title.trim()) return;

    onSubmit({
      userId,
      title: title.trim(),
      description: description.trim() || undefined,
      date,
      startTime: startTime || undefined,
      endTime: endTime || undefined,
      type,
      color: EVENT_TYPE_META[type].color,
    });
    onOpenChange(false);
  };

  return (
    <Dialog.Root open={open} onOpenChange={(details) => onOpenChange(details.open)}>
      <Portal>
        <Dialog.Backdrop />
        <Dialog.Positioner>
          <Dialog.Content>
            <Dialog.Header justifyContent="center">
              <Dialog.Title
                bg="blue.solid"
                color="white"
                px={4}
                py={1.5}
                borderRadius="xl"
                textAlign="center"
                fontSize="sm"
                fontWeight="normal"
              >
                Добавить новое событие
              </Dialog.Title>
            </Dialog.Header>

            <Dialog.Body>
              <Flex direction="column" gap={4}>
                <Box>
                  <Text mb={1} fontSize="sm" fontWeight="medium">
                    Название
                  </Text>
                  <Input
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="Например, встреча"
                  />
                </Box>

                <Box>
                  <Text mb={1} fontSize="sm" fontWeight="medium">
                    Тип события
                  </Text>
                  <Flex gap={2} wrap="wrap">
                    {EVENT_TYPES.map((value) => {
                      const hex = EVENT_COLOR_HEX[EVENT_TYPE_META[value].color];
                      const Icon = ICONS[value];
                      return (
                        <Button
                          key={value}
                          size="sm"
                          bg={hex}
                          color="#1A202C"
                          onClick={() => setType(value)}
                          flexGrow={1}
                          flexBasis="calc(25% - 0.375rem)"
                          minW="0"
                          px={2}
                          py={2}
                          fontSize="xs"
                          borderWidth="2px"
                          borderColor={type === value ? "fg" : "transparent"}
                          fontWeight={type === value ? "bold" : "medium"}
                          borderRadius="xl"
                          _hover={{ bg: hex, opacity: 0.9 }}
                          justifyContent="center"
                        >
                          <Flex
                            direction="column"
                            align="center"
                            gap={0.5}
                            lineHeight={1}
                          >
                            <Icon width="20" height="20" />
                            <Text
                              fontSize="xs"
                              fontWeight="medium"
                              display={{ base: "none", md: "inline" }}
                            >
                              {EVENT_TYPE_META[value].label}
                            </Text>
                          </Flex>
                        </Button>
                      );
                    })}
                  </Flex>
                </Box>

                <Box>
                  <Text mb={1} fontSize="sm" fontWeight="medium">
                    Дата
                  </Text>
                  <Input
                    type="date"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                  />
                </Box>

                <Flex gap={4} align="flex-start">
                  <Box flex="1">
                    <Text mb={1} fontSize="sm" fontWeight="medium">
                      Начало
                    </Text>
                    <Input
                      type="time"
                      value={startDraft}
                      onChange={(e) => setStartDraft(e.target.value)}
                    />
                    <Button
                      mt={2}
                      width="100%"
                      size="sm"
                      colorPalette="blue"
                      borderRadius="xl"
                      onClick={handleStartConfirm}
                    >
                      Выбрать
                    </Button>
                  </Box>
                  <Box flex="1">
                    <Text mb={1} fontSize="sm" fontWeight="medium">
                      Конец
                    </Text>
                    <Input
                      type="time"
                      value={endDraft}
                      onChange={(e) => setEndDraft(e.target.value)}
                    />
                    <Button
                      mt={2}
                      width="100%"
                      size="sm"
                      colorPalette="blue"
                      borderRadius="xl"
                      onClick={handleEndConfirm}
                    >
                      Выбрать
                    </Button>
                  </Box>
                </Flex>

                <Box>
                  <Text mb={1} fontSize="sm" fontWeight="medium">
                    Описание
                  </Text>
                  <Textarea
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Детали события"
                  />
                </Box>
              </Flex>
            </Dialog.Body>

            <Dialog.Footer justifyContent="space-between">
              <Button
                variant="outline"
                borderRadius="xl"
                onClick={() => onOpenChange(false)}
              >
                Отмена
              </Button>
              <Button
                colorPalette="blue"
                borderRadius="xl"
                onClick={handleSubmit}
              >
                Сохранить
              </Button>
            </Dialog.Footer>

            <Dialog.CloseTrigger />
          </Dialog.Content>
        </Dialog.Positioner>
      </Portal>
    </Dialog.Root>
  );
}
