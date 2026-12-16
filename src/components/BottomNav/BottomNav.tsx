import { Box, Flex, IconButton, Text } from "@chakra-ui/react";
import { useState, type ReactNode } from "react";
import { useNavigate } from "react-router-dom";
import { useAppSelector } from "../../store/hooks";
import { selectIsAuthenticated } from "../../store/selectors";
import {
  CloseIcon,
  HouseIcon,
  MenuIcon,
  PlusIcon,
  UserIcon,
} from "../icons/Icons";

interface BottomNavProps {
  onAdd: () => void;
}

interface MenuAction {
  label: string;
  icon: ReactNode;
  onClick: () => void;
}

/**
 * Высота области, зарезервированной под кнопкой меню.
 * Благодаря ей сама кнопка не смещается при раскрытии меню,
 * а ряд действий выезжает вниз в свободное пространство.
 */
const MENU_ROW_SPACE = "72px";

/**
 * Нижняя навигация: центральная кнопка меню (неподвижная) и ряд действий,
 * которые анимированно выезжают вниз по горизонтальной линии.
 */
export function BottomNav({ onAdd }: BottomNavProps) {
  const navigate = useNavigate();
  const isAuthenticated = useAppSelector(selectIsAuthenticated);
  const [open, setOpen] = useState(false);

  const close = () => setOpen(false);

  const handleAdd = () => {
    close();
    if (isAuthenticated) {
      onAdd();
    } else {
      navigate("/login");
    }
  };

  const actions: MenuAction[] = [
    {
      label: "Домой",
      icon: <HouseIcon width="20" height="20" />,
      onClick: () => {
        close();
        navigate("/");
      },
    },
    {
      label: "Добавить",
      icon: <PlusIcon width="20" height="20" />,
      onClick: handleAdd,
    },
    {
      label: "Профиль",
      icon: <UserIcon width="20" height="20" />,
      onClick: () => {
        close();
        navigate("/profile");
      },
    },
  ];

  return (
    <Box
      position="fixed"
      bottom={0}
      left={0}
      right={0}
      zIndex={20}
      pointerEvents="none"
    >
      <Flex
        position="relative"
        justify="center"
        align="flex-start"
        pb={MENU_ROW_SPACE}
      >
        {/* Кнопка меню — всегда на одном месте */}
        <IconButton
          aria-label={open ? "Закрыть меню" : "Открыть меню"}
          size="lg"
          borderRadius="full"
          colorPalette="blue"
          variant="solid"
          boxShadow="lg"
          pointerEvents="auto"
          onClick={() => setOpen((value) => !value)}
        >
          <Box position="relative" boxSize="24px">
            <Box
              position="absolute"
              inset={0}
              transition="all 0.25s ease"
              opacity={open ? 0 : 1}
              transform={
                open ? "rotate(90deg) scale(0.6)" : "rotate(0deg) scale(1)"
              }
            >
              <MenuIcon width="24" height="24" />
            </Box>
            <Box
              position="absolute"
              inset={0}
              transition="all 0.25s ease"
              opacity={open ? 1 : 0}
              transform={
                open ? "rotate(0deg) scale(1)" : "rotate(-90deg) scale(0.6)"
              }
            >
              <CloseIcon width="24" height="24" />
            </Box>
          </Box>
        </IconButton>

        {/* Ряд действий — выезжает вниз из-под кнопки меню */}
        <Flex
          position="absolute"
          bottom={0}
          left={0}
          right={0}
          justify="center"
          align="flex-start"
          gap={4}
          pointerEvents={open ? "auto" : "none"}
        >
          {actions.map((action, index) => (
            <Flex
              key={action.label}
              direction="column"
              align="center"
              gap={1}
              opacity={open ? 1 : 0}
              transform={
                open ? "translateY(0) scale(1)" : "translateY(-32px) scale(0.9)"
              }
              transition="opacity 0.22s ease, transform 0.22s ease"
              transitionDelay={`${open ? index * 60 : 0}ms`}
            >
              <IconButton
                aria-label={action.label}
                title={action.label}
                size="md"
                borderRadius="full"
                colorPalette="blue"
                variant="solid"
                boxShadow="md"
                onClick={action.onClick}
              >
                {action.icon}
              </IconButton>
              <Text fontSize="2xs" fontWeight="medium" color="fg.muted">
                {action.label}
              </Text>
            </Flex>
          ))}
        </Flex>
      </Flex>
    </Box>
  );
}
