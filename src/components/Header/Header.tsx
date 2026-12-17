import { Flex, Heading, IconButton } from "@chakra-ui/react";
import { ChevronLeftIcon, ChevronRightIcon } from "../icons/Icons";
import { ThemeToggle } from "../ui/ThemeToggle";

interface HeaderProps {
  title: string;
  onPrev: () => void;
  onNext: () => void;
}

/** Шапка календаря: название месяца и года, навигация и переключатель темы */
export function Header({ title, onPrev, onNext }: HeaderProps) {
  return (
    <Flex justify="space-between" align="center" mb={4} gap={2}>
      <Flex align="center" gap={7} minW={0}>
        <IconButton
          aria-label="Предыдущий месяц"
          variant="ghost"
          size="sm"
          onClick={onPrev}
        >
          <ChevronLeftIcon width="18" height="18" />
        </IconButton>
        <Heading
          size="lg"
          textTransform="capitalize"
          whiteSpace="nowrap"
          overflow="hidden"
          textOverflow="ellipsis"
        >
          {title}
        </Heading>
        <IconButton
          aria-label="Следующий месяц"
          variant="ghost"
          size="sm"
          onClick={onNext}
        >
          <ChevronRightIcon width="18" height="18" />
        </IconButton>
      </Flex>

      <Flex align="center" gap={1} flexShrink={0}>
        <ThemeToggle />
      </Flex>
    </Flex>
  );
}
