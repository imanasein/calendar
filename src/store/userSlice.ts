import { createSlice, nanoid, type PayloadAction } from "@reduxjs/toolkit";
import type { AuthStatus, User } from "../types";
import { loadCurrentUserId, loadUsers } from "../utils/storage";

export interface RegisterPayload {
  name: string;
  email: string;
  password: string;
}

export interface LoginPayload {
  email: string;
  password: string;
}

export interface UpdateProfilePayload {
  /** Новое имя пользователя */
  name?: string;
  /** Новый email (приводится к нижнему регистру) */
  email?: string;
  /** Аватар: data URL изображения или эмодзи */
  avatar?: string;
}

export interface UserState {
  /** Все зарегистрированные пользователи */
  users: User[];
  /** id текущего авторизованного пользователя */
  currentUserId: string | null;
  /** Статус авторизации */
  status: AuthStatus;
  /** Текст последней ошибки авторизации */
  error: string | null;
}

/** Демонстрационный аккаунт — создаётся при первом запуске */
const DEMO_USER: User = {
  id: "demo-user",
  name: "Демо Пользователь",
  email: "demo@calendar.app",
  password: "demo1234",
  createdAt: new Date().toISOString(),
};

function getInitialUsers(): User[] {
  const stored = loadUsers();
  return stored.length > 0 ? stored : [DEMO_USER];
}

const initialState: UserState = {
  users: getInitialUsers(),
  currentUserId: loadCurrentUserId(),
  status: "idle",
  error: null,
};

const userSlice = createSlice({
  name: "user",
  initialState,
  reducers: {
    register: {
      reducer(state, action: PayloadAction<User>) {
        const exists = state.users.some(
          (user) => user.email === action.payload.email,
        );
        if (exists) {
          state.status = "error";
          state.error = "Пользователь с таким email уже зарегистрирован";
          return;
        }
        state.users.push(action.payload);
        state.currentUserId = action.payload.id;
        state.status = "authenticated";
        state.error = null;
      },
      prepare(payload: RegisterPayload) {
        return {
          payload: {
            id: nanoid(),
            name: payload.name.trim(),
            email: payload.email.trim().toLowerCase(),
            password: payload.password,
            createdAt: new Date().toISOString(),
          } satisfies User,
        };
      },
    },
    login(state, action: PayloadAction<LoginPayload>) {
      const email = action.payload.email.trim().toLowerCase();
      const user = state.users.find(
        (item) =>
          item.email === email && item.password === action.payload.password,
      );
      if (!user) {
        state.status = "error";
        state.error = "Неверный email или пароль";
        return;
      }
      state.currentUserId = user.id;
      state.status = "authenticated";
      state.error = null;
    },
    logout(state) {
      state.currentUserId = null;
      state.status = "idle";
      state.error = null;
    },
    updateProfile(state, action: PayloadAction<UpdateProfilePayload>) {
      const user = state.users.find((item) => item.id === state.currentUserId);
      if (!user) return;
      const { name, email, avatar } = action.payload;
      if (name !== undefined) user.name = name.trim();
      if (email !== undefined) user.email = email.trim().toLowerCase();
      if (avatar !== undefined) user.avatar = avatar;
    },
    clearError(state) {
      state.error = null;
      if (state.status === "error") {
        state.status = "idle";
      }
    },
  },
});

export const { register, login, logout, updateProfile, clearError } =
  userSlice.actions;
export default userSlice.reducer;
