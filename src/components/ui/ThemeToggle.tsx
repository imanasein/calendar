import { IconButton } from "@chakra-ui/react";
import { MoonIcon, SunIcon } from "../icons/Icons";
import { useColorMode } from "./color-mode";

/** Кнопка переключения светлой/тёмной темы */
export function ThemeToggle() {
  const { colorMode, toggleColorMode } = useColorMode();

  return (
    <IconButton
      aria-label="Переключить тему"
      title="Переключить тему"
      variant="ghost"
      borderRadius="full"
      onClick={toggleColorMode}
    >
      {colorMode === "dark" ? (
        <SunIcon width="20" height="20" />
      ) : (
        <MoonIcon width="20" height="20" />
      )}
    </IconButton>
  );
}
