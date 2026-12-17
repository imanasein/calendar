import { Box, Button, Heading, Text } from "@chakra-ui/react";
import { useNavigate } from "react-router-dom";

export function ServerErrorPage() {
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
        <Heading size="5xl" color="red.solid" mb={4}>
          501
        </Heading>
        <Heading size="lg" mb={2}>
          Ошибка сервера
        </Heading>
        <Text color="fg.muted" mb={6}>
          На сервере произошла ошибка...
        </Text>
        <Button colorPalette="blue" onClick={() => navigate("/")}>
          На главную
        </Button>
      </Box>
    </Box>
  );
}
