import { Box, Button, Heading, Text } from "@chakra-ui/react";
import { useNavigate } from "react-router-dom";

export function NotFoundPage() {
  const navigate = useNavigate();

  return (
    <Box
      minH="100vh"
      display="flex"
      alignItems="center"
      justifyContent="center"
      px={4}
    >
      <Box textAlign="center" maxW="400px">
        <Heading size="5xl" color="blue.solid" mb={4}>
          404
        </Heading>
        <Heading size="lg" mb={2}>
          Страница не найдена
        </Heading>
        <Text color="fg.muted" mb={6}>
          Страница не найдена :(  \nДавайте вернемся на Главную :)
        </Text>
        <Button colorPalette="blue" onClick={() => navigate("/")}>
          На главную
        </Button>
      </Box>
    </Box>
  );
}
