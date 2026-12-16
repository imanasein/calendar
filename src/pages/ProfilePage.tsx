import { useRef, useState, type ChangeEvent } from "react";
import {
  Box,
  Button,
  Flex,
  IconButton,
  Image,
  Input,
  Text,
} from "@chakra-ui/react";
import { useNavigate } from "react-router-dom";
import { useAppDispatch, useAppSelector } from "../store/hooks";
import { logout, updateProfile } from "../store/userSlice";
import { selectCurrentUser, selectUsers } from "../store/selectors";
import { AuthLayout } from "../components/auth/AuthLayout";
import {
  CameraIcon,
  CheckIcon,
  HouseIcon,
  LogOutIcon,
  PencilIcon,
} from "../components/icons/Icons";
import { fileToAvatarDataUrl } from "../utils/image";

/** Предустановленные аватары-эмодзи */
const PRESET_AVATARS = ["😀", "🐱", "🐶", "🌸", "🚀", "⚽", "🎧", "🎨"];

/** Защищённая страница профиля: аватар и редактирование данных аккаунта */
export function ProfilePage() {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const user = useAppSelector(selectCurrentUser);
  const users = useAppSelector(selectUsers);

  const [name, setName] = useState(user?.name ?? "");
  const [email, setEmail] = useState(user?.email ?? "");
  const [editingName, setEditingName] = useState(false);
  const [editingEmail, setEditingEmail] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleLogout = () => {
    dispatch(logout());
    navigate("/");
  };

  const nameChanged = name.trim() !== (user?.name ?? "");
  const emailChanged = email.trim().toLowerCase() !== (user?.email ?? "");
  const isDirty = nameChanged || emailChanged;

  const handleSave = () => {
    setError(null);
    const trimmedName = name.trim();
    const trimmedEmail = email.trim().toLowerCase();

    if (!trimmedName) {
      setError("Укажите имя");
      return;
    }
    if (!trimmedEmail) {
      setError("Укажите email");
      return;
    }
    if (
      users.some((item) => item.id !== user?.id && item.email === trimmedEmail)
    ) {
      setError("Пользователь с таким email уже существует");
      return;
    }

    dispatch(updateProfile({ name: trimmedName, email: trimmedEmail }));
    setEditingName(false);
    setEditingEmail(false);
  };

  const handleAvatarFile = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    // Сбрасываем значение, чтобы можно было выбрать тот же файл повторно
    event.target.value = "";
    if (!file) return;

    setError(null);
    try {
      const dataUrl = await fileToAvatarDataUrl(file);
      dispatch(updateProfile({ avatar: dataUrl }));
    } catch {
      setError("Не удалось загрузить изображение");
    }
  };

  const handlePreset = (emoji: string) => {
    setError(null);
    dispatch(updateProfile({ avatar: emoji }));
  };

  const handleRemoveAvatar = () => {
    setError(null);
    dispatch(updateProfile({ avatar: "" }));
  };

  const avatar = user?.avatar ?? "";
  const isImageAvatar = avatar.startsWith("data:");
  const initials = (user?.name ?? "?").trim().charAt(0).toUpperCase() || "?";

  return (
    <AuthLayout
      title="Профиль"
      subtitle="Данные вашего аккаунта"
      footer={
        <Flex justify="center" gap={3}>
          <IconButton
            aria-label="На главную"
            title="На главную"
            variant="outline"
            colorPalette="blue"
            onClick={() => navigate("/")}
          >
            <HouseIcon width="20" height="20" />
          </IconButton>
          <IconButton
            aria-label="Выйти из аккаунта"
            title="Выйти из аккаунта"
            variant="outline"
            colorPalette="red"
            onClick={handleLogout}
          >
            <LogOutIcon width="20" height="20" />
          </IconButton>
        </Flex>
      }
    >
      <Flex direction="column" gap={5}>
        {/* Аватар: загрузка фото или выбор из готовых */}
        <Flex direction="column" align="center" gap={3}>
          <Box
            boxSize="96px"
            borderRadius="full"
            overflow="hidden"
            bg="blue.subtle"
            color="blue.fg"
            display="flex"
            alignItems="center"
            justifyContent="center"
            flexShrink={0}
          >
            {isImageAvatar ? (
              <Image
                src={avatar}
                alt="Аватар"
                boxSize="100%"
                objectFit="cover"
              />
            ) : avatar ? (
              <Text fontSize="7xl" lineHeight="1">
                {avatar}
              </Text>
            ) : (
              <Text fontSize="2xl" fontWeight="bold">
                {initials}
              </Text>
            )}
          </Box>

          <Flex gap={2} wrap="wrap" justify="center">
            <Button
              size="sm"
              variant="outline"
              colorPalette="blue"
              onClick={() => fileInputRef.current?.click()}
            >
              <CameraIcon width="16" height="16" />
              Загрузить фото
            </Button>
            {avatar && (
              <Button
                size="sm"
                variant="ghost"
                colorPalette="gray"
                onClick={handleRemoveAvatar}
              >
                Удалить
              </Button>
            )}
          </Flex>

          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            hidden
            onChange={handleAvatarFile}
          />

          <Flex gap={2} wrap="wrap" justify="center">
            {PRESET_AVATARS.map((emoji) => (
              <IconButton
                key={emoji}
                aria-label={`Выбрать аватар ${emoji}`}
                title="Выбрать этот аватар"
                borderRadius="full"
                variant={avatar === emoji ? "solid" : "outline"}
                colorPalette={avatar === emoji ? "blue" : "gray"}
                fontSize="xl"
                onClick={() => handlePreset(emoji)}
              >
                {emoji}
              </IconButton>
            ))}
          </Flex>
        </Flex>

        {/* Имя */}
        <Box>
          <Flex justify="space-between" align="center" mb={1}>
            <Text fontSize="sm" color="fg.muted">
              Имя
            </Text>
            {!editingName && (
              <IconButton
                aria-label="Редактировать имя"
                title="Редактировать имя"
                size="xs"
                variant="ghost"
                onClick={() => setEditingName(true)}
              >
                <PencilIcon width="16" height="16" />
              </IconButton>
            )}
          </Flex>
          {editingName ? (
            <Flex gap={2}>
              <Input
                autoFocus
                value={name}
                onChange={(event) => setName(event.target.value)}
                placeholder="Как вас зовут"
              />
              <IconButton
                aria-label="Готово"
                size="sm"
                colorPalette="blue"
                onClick={() => setEditingName(false)}
              >
                <CheckIcon width="16" height="16" />
              </IconButton>
            </Flex>
          ) : (
            <Text fontWeight="medium">{user?.name}</Text>
          )}
        </Box>

        {/* Email */}
        <Box>
          <Flex justify="space-between" align="center" mb={1}>
            <Text fontSize="sm" color="fg.muted">
              Email
            </Text>
            {!editingEmail && (
              <IconButton
                aria-label="Редактировать email"
                title="Редактировать email"
                size="xs"
                variant="ghost"
                onClick={() => setEditingEmail(true)}
              >
                <PencilIcon width="16" height="16" />
              </IconButton>
            )}
          </Flex>
          {editingEmail ? (
            <Flex gap={2}>
              <Input
                autoFocus
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="you@example.com"
              />
              <IconButton
                aria-label="Готово"
                size="sm"
                colorPalette="blue"
                onClick={() => setEditingEmail(false)}
              >
                <CheckIcon width="16" height="16" />
              </IconButton>
            </Flex>
          ) : (
            <Text fontWeight="medium">{user?.email}</Text>
          )}
        </Box>

        {error && (
          <Text color="red.fg" fontSize="sm">
            {error}
          </Text>
        )}

        {/* Кнопка сохранения видна только при изменении имени или email */}
        {isDirty && (
          <Button colorPalette="blue" width="100%" onClick={handleSave}>
            Сохранить изменения
          </Button>
        )}
      </Flex>
    </AuthLayout>
  );
}
