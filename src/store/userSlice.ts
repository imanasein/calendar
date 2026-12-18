import { createSlice, createAsyncThunk, type PayloadAction } from "@reduxjs/toolkit";
import type { User as SupabaseUser } from "@supabase/auth-ui-shared";
import type { AuthStatus } from "../types";
import {
  signUp as supabaseSignUp,
  signIn as supabaseSignIn,
  signOut as supabaseSignOut,
  getCurrentUser,
  updateProfile as supabaseUpdateProfile,
  onAuthStateChange,
  getSession,
} from "../api/supabaseAuth";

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

/** Профиль из таблицы profiles */
interface Profile {
  name: string;
  email: string;
  avatar: string | null;
}

export interface UserState {
  /** Текущий Supabase-пользователь */
  supabaseUser: SupabaseUser | null;
  /** Данные профиля */
  profile: Profile | null;
  /** id текущего авторизованного пользователя */
  currentUserId: string | null;
  /** Статус авторизации */
  status: AuthStatus;
  /** Текст последней ошибки авторизации */
  error: string | null;
}

const initialState: UserState = {
  supabaseUser: null,
  profile: null,
  currentUserId: null,
  status: "idle",
  error: null,
};

/** Восстановление сессии при загрузке приложения */
export const initializeAuth = createAsyncThunk(
  "user/initializeAuth",
  async () => {
    const session = await getSession();
    if (!session?.user) {
      return { user: null, profile: null };
    }

    const { user, profile, error } = await getCurrentUser();
    if (error) {
      throw new Error(error);
    }

    return { user, profile };
  },
);

/** Регистрация нового пользователя */
export const register = createAsyncThunk(
  "user/register",
  async (
    payload: RegisterPayload,
    { rejectWithValue },
  ): Promise<{ user: SupabaseUser; profile: Profile }> => {
    const { user, error } = await supabaseSignUp(
      payload.email,
      payload.password,
      payload.name,
    );
    if (error) {
      return rejectWithValue(error);
    }
    if (!user) {
      return rejectWithValue("Не удалось создать пользователя");
    }

    // Загружаем созданный профиль
    const { profile: loadedProfile, error: profileError } = await getCurrentUser();
    if (profileError || !loadedProfile) {
      return rejectWithValue("Не удалось загрузить профиль");
    }

    return { user, profile: loadedProfile };
  },
);

/** Вход в систему */
export const login = createAsyncThunk(
  "user/login",
  async (payload: LoginPayload, { rejectWithValue }) => {
    const { user, error } = await supabaseSignIn(payload.email, payload.password);
    if (error) {
      return rejectWithValue(error);
    }
    if (!user) {
      return rejectWithValue("Не удалось войти");
    }

    const { profile, error: profileError } = await getCurrentUser();
    if (profileError || !profile) {
      return rejectWithValue("Не удалось загрузить профиль");
    }

    return { user, profile };
  },
);

/** Выход из системы */
export const logout = createAsyncThunk(
  "user/logout",
  async () => {
    await supabaseSignOut();
  },
);

/** Обновление профиля */
export const updateProfile = createAsyncThunk(
  "user/updateProfile",
  async (
    payload: UpdateProfilePayload & { userId: string },
    { rejectWithValue },
  ) => {
    const { error } = await supabaseUpdateProfile(payload.userId, {
      name: payload.name,
      email: payload.email,
      avatar: payload.avatar,
    });
    if (error) {
      return rejectWithValue(error);
    }

    // Загружаем обновлённый профиль
    const { profile, error: profileError } = await getCurrentUser();
    if (profileError || !profile) {
      return rejectWithValue("Не удалось загрузить профиль");
    }

    return profile;
  },
);

const userSlice = createSlice({
  name: "user",
  initialState,
  reducers: {
    clearError(state) {
      state.error = null;
      if (state.status === "error") {
        state.status = "idle";
      }
    },
    /** Обновить профиль локально (при onAuthStateChange) */
    setProfile(state, action: PayloadAction<Profile | null>) {
      state.profile = action.payload;
      state.currentUserId = action.payload?.name ? state.currentUserId : state.currentUserId;
    },
  },
  extraReducers: (builder) => {
    builder
      // Initialize
      .addCase(initializeAuth.pending, (state) => {
        state.status = "loading";
      })
      .addCase(initializeAuth.fulfilled, (state, action) => {
        state.status = "idle";
        if (action.payload.user) {
          state.supabaseUser = action.payload.user;
          state.profile = action.payload.profile;
          state.currentUserId = action.payload.user.id;
        }
      })
      .addCase(initializeAuth.rejected, (state) => {
        state.status = "idle";
        state.supabaseUser = null;
        state.profile = null;
        state.currentUserId = null;
      })
      // Register
      .addCase(register.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(register.fulfilled, (state, action) => {
        state.status = "authenticated";
        state.supabaseUser = action.payload.user;
        state.profile = action.payload.profile;
        state.currentUserId = action.payload.user.id;
      })
      .addCase(register.rejected, (state, action) => {
        state.status = "error";
        state.error = action.payload as string;
      })
      // Login
      .addCase(login.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(login.fulfilled, (state, action) => {
        state.status = "authenticated";
        state.supabaseUser = action.payload.user;
        state.profile = action.payload.profile;
        state.currentUserId = action.payload.user.id;
      })
      .addCase(login.rejected, (state, action) => {
        state.status = "error";
        state.error = action.payload as string;
      })
      // Logout
      .addCase(logout.fulfilled, (state) => {
        state.supabaseUser = null;
        state.profile = null;
        state.currentUserId = null;
        state.status = "idle";
      })
      // Update Profile
      .addCase(updateProfile.fulfilled, (state, action) => {
        state.profile = action.payload;
      })
      .addCase(updateProfile.rejected, (state, action) => {
        state.error = action.payload as string;
      });
  },
});

export const { clearError, setProfile } = userSlice.actions;
export default userSlice.reducer;
