import { useState, type FormEvent } from "react";
import { Button, Flex, Input, Text } from "@chakra-ui/react";
import { useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "../store/hooks";
import { clearError, register, initializeAuth } from "../store/userSlice";
import { selectAuthError, selectAuthStatus } from "../store/selectors";
import { AuthLayout } from "../components/auth/AuthLayout";

/** Страница регистрации нового пользователя */
export function RegisterPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const authError = useSelector(selectAuthError);
  const status = useSelector(selectAuthStatus);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [localError, setLocalError] = useState<string | null>(null);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setLocalError(null);

    if (!name.trim()) {
      setLocalError("Укажите имя");
      return;
    }
    if (!email.trim()) {
      setLocalError("Укажите email");
      return;
    }
    if (password.length < 6) {
      setLocalError("Пароль должен содержать минимум 6 символов");
      return;
    }
    if (password !== confirm) {
      setLocalError("Пароли не совпадают");
      return;
    }

    dispatch(clearError());
    const result = await dispatch(register({ name, email, password }));
    if (register.fulfilled.match(result)) {
      navigate("/");
    }
  };

  const error = localError ?? authError;

  return (
    <AuthLayout
      title="Регистрация"
      subtitle="Создайте аккаунт для планирования событий"
      footer={
        <Flex direction="column" gap={1} align="center">
          <Text color="fg.muted" fontSize="md" fontStyle="italic">
            Вернуться
          </Text>
          <Button
            variant="outline"
            colorPalette="blue"
            width={"full"}
            onClick={() => navigate("/")}
          >
            на главную
          </Button>
        </Flex>
      }
    >
      <form onSubmit={handleSubmit}>
        <Flex direction="column" gap={4}>
          <Flex direction="column" gap={1}>
            <Text fontSize="sm" fontWeight="medium">
              Имя
            </Text>
            <Input
              placeholder="Как вас зовут"
              autoComplete="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </Flex>

          <Flex direction="column" gap={1}>
            <Text fontSize="sm" fontWeight="medium">
              Email
            </Text>
            <Input
              type="email"
              autoComplete="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </Flex>

          <Flex direction="column" gap={1}>
            <Text fontSize="sm" fontWeight="medium">
              Пароль
            </Text>
            <Input
              type="password"
              autoComplete="new-password"
              placeholder="Минимум 6 символов"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </Flex>

          <Flex direction="column" gap={1}>
            <Text fontSize="sm" fontWeight="medium">
              Повторите пароль
            </Text>
            <Input
              type="password"
              autoComplete="new-password"
              placeholder="Повторите пароль"
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
            />
          </Flex>

          {error && (
            <Text color="red.fg" fontSize="sm">
              {error}
            </Text>
          )}

          <Button
            type="submit"
            colorPalette="blue"
            width="100%"
            loading={status === "loading"}
          >
            Зарегистрироваться
          </Button>
        </Flex>
      </form>
    </AuthLayout>
  );
}
