import {
  createSlice,
  createAsyncThunk,
  type PayloadAction,
} from "@reduxjs/toolkit";
import type { User as SupabaseUser } from "@supabase/supabase-js";
import type { AuthStatus } from "../types";
import {
  signUp as supabaseSignUp,
  signIn as supabaseSignIn,
  signOut as supabaseSignOut,
  getCurrentUser,
  updateProfile as supabaseUpdateProfile,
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
  name?: string;
  email?: string;
  avatar?: string;
}

/** Профиль из таблицы profiles */
export interface Profile {
  name: string;
  email: string;
  avatar: string | null;
}

export interface UserState {
  supabaseUser: SupabaseUser | null;
  profile: Profile | null;
  currentUserId: string | null;
  status: AuthStatus;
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
export const initializeAuth = createAsyncThunk<
  { user: SupabaseUser | null; profile: Profile | null },
  void,
  { rejectValue: string }
>("user/initializeAuth", async (_, { rejectWithValue }) => {
  const session = await getSession();
  if (!session?.user) {
    return { user: null, profile: null };
  }

  const { user, profile, error } = await getCurrentUser();
  if (error) {
    return rejectWithValue(error);
  }

  return { user, profile };
});

/** Регистрация нового пользователя */
export const register = createAsyncThunk<
  { user: SupabaseUser; profile: Profile },
  RegisterPayload,
  { rejectValue: string }
>("user/register", async (payload, { rejectWithValue }) => {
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

  const { profile: loadedProfile, error: profileError } =
    await getCurrentUser();
  if (profileError || !loadedProfile) {
    return rejectWithValue("Не удалось загрузить профиль");
  }

  return { user, profile: loadedProfile };
});

/** Вход в систему */
export const login = createAsyncThunk<
  { user: SupabaseUser; profile: Profile },
  LoginPayload,
  { rejectValue: string }
>("user/login", async (payload, { rejectWithValue }) => {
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
});

/** Выход из системы */
export const logout = createAsyncThunk<void, void, { rejectValue: string }>(
  "user/logout",
  async (_, { rejectWithValue }) => {
    try {
      await supabaseSignOut();
    } catch (err) {
      return rejectWithValue(
        err instanceof Error ? err.message : "Не удалось выйти из системы",
      );
    }
  },
);

/** Обновление профиля */
export const updateProfile = createAsyncThunk<
  Profile,
  UpdateProfilePayload & { userId: string },
  { rejectValue: string }
>("user/updateProfile", async (payload, { rejectWithValue }) => {
  const { error } = await supabaseUpdateProfile(payload.userId, {
    name: payload.name,
    email: payload.email,
    avatar: payload.avatar,
  });
  if (error) {
    return rejectWithValue(error);
  }

  const { profile, error: profileError } = await getCurrentUser();
  if (profileError || !profile) {
    return rejectWithValue("Не удалось загрузить профиль");
  }

  return profile;
});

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
        state.error = action.payload ?? "Ошибка регистрации";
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
        state.error = action.payload ?? "Ошибка входа";
      })
      // Logout
      .addCase(logout.fulfilled, (state) => {
        state.supabaseUser = null;
        state.profile = null;
        state.currentUserId = null;
        state.error = null;
        state.status = "idle";
      })
      // Update Profile
      .addCase(updateProfile.fulfilled, (state, action) => {
        state.profile = action.payload;
      })
      .addCase(updateProfile.rejected, (state, action) => {
        state.error = action.payload ?? "Не удалось обновить профиль";
      });
  },
});

export const { clearError, setProfile } = userSlice.actions;
export default userSlice.reducer;
