import { Box, Flex, Heading, Text } from "@chakra-ui/react";
import type { ReactNode } from "react";
import { ThemeToggle } from "../ui/ThemeToggle";

interface AuthLayoutProps {
  title: string;
  subtitle?: string;
  children: ReactNode;
  footer?: ReactNode;
}

/** Общая вёрстка для страниц авторизации и регистрации */
export function AuthLayout({
  title,
  subtitle,
  children,
  footer,
}: AuthLayoutProps) {
  return (
    <Flex
      minH="100vh"
      bg="bg.subtle"
      align="center"
      justify="center"
      px={4}
      py={8}
    >
      <Box position="fixed" top={3} right={3}>
        <ThemeToggle />
      </Box>

      <Box
        w="100%"
        maxW="420px"
        bg="bg.panel"
        borderWidth="1px"
        borderColor="border.subtle"
        borderRadius="2xl"
        p={6}
        shadow="md"
      >
        <Heading size="lg" textAlign="center">
          {title}
        </Heading>
        {subtitle && (
          <Text color="fg.muted" textAlign="center" mt={1} fontSize="sm">
            {subtitle}
          </Text>
        )}
        <Box mt={6}>{children}</Box>
        {footer && (
          <Box mt={6} textAlign="center" fontSize="sm">
            {footer}
          </Box>
        )}
      </Box>
    </Flex>
  );
}
