import { useState, type FormEvent } from "react";
import { Button, Flex, Input, Text } from "@chakra-ui/react";
import { useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "../store/hooks";
import { clearError, login, initializeAuth } from "../store/userSlice";
import { selectAuthError, selectAuthStatus } from "../store/selectors";
import { AuthLayout } from "../components/auth/AuthLayout";

/** Страница входа в приложение */
export function LoginPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const error = useSelector(selectAuthError);
  const status = useSelector(selectAuthStatus);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (!email.trim() || !password) return;
    dispatch(clearError());
    const result = await dispatch(login({ email, password }));
    if (login.fulfilled.match(result)) {
      navigate("/");
    }
  };

  return (
    <AuthLayout
      title="Вход"
      subtitle="Войдите, чтобы видеть свои события"
      footer={
        <Flex direction="column" gap={1} align="center">
          <Text color="fg.muted" fontSize="md" fontStyle="italic">
            {" "}
            У Вас до сих пор нет аккаунта?
          </Text>
          <Button
            variant="outline"
            colorPalette="blue"
            width={"full"}
            onClick={() => navigate("/register")}
          >
            Зарегистрироваться
          </Button>
        </Flex>
      }
    >
      <form onSubmit={handleSubmit}>
        <Flex direction="column" gap={4}>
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
              autoComplete="current-password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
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
            Войти
          </Button>
        </Flex>
      </form>
    </AuthLayout>
  );
}
