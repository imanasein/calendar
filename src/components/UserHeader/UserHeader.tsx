import { Box, Button, Flex, Image, Text } from "@chakra-ui/react";
import type { User } from "../../types";

interface UserHeaderProps {
  currentUser: User | null;
  onLogin: () => void;
  onProfileClick: () => void;
}

/**
 * Шапка страницы: кнопка "Войти" или аватар/имя пользователя.
 */
export function UserHeader({
  currentUser,
  onLogin,
  onProfileClick,
}: UserHeaderProps) {
  if (!currentUser) {
    return (
      <Button
        size="sm"
        variant="outline"
        colorPalette="blue"
        flexShrink={0}
        onClick={onLogin}
      >
        Войти
      </Button>
    );
  }

  return (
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
        cursor="pointer"
        onClick={onProfileClick}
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
            <Text fontSize="xl" lineHeight={1}>
              {currentUser.avatar}
            </Text>
          )
        ) : (
          <Text fontSize="xl" lineHeight={1}>
            🚀
          </Text>
        )}
      </Box>
      <Box cursor="pointer" onClick={onProfileClick}>
        <Text
          fontWeight="semibold"
          overflow="hidden"
          whiteSpace="nowrap"
          textOverflow="ellipsis"
          minW={0}
        >
          {currentUser.name}
        </Text>
      </Box>
    </Flex>
  );
}
