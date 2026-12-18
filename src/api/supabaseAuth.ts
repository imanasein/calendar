import type { User } from "@supabase/auth-ui-shared";
import { supabase } from "./supabaseClient";

export interface RegisterResult {
  user: User | null;
  error: string | null;
}

export interface LoginResult {
  user: User | null;
  error: string | null;
}

/**
 * Регистрация нового пользователя через Supabase Auth.
 * После создания auth-пользователя создаёт запись в profiles.
 */
export async function signUp(
  email: string,
  password: string,
  name: string,
): Promise<RegisterResult> {
  try {
    const { data: authData, error: authError } = await supabase.auth.signUp({
      email: email.trim().toLowerCase(),
      password,
      options: {
        data: {
          name: name.trim(),
        },
      },
    });

    if (authError) {
      return { user: null, error: authError.message };
    }

    // Создаём запись в profiles
    if (authData.user) {
      const { error: profileError } = await supabase
        .from("profiles")
        .insert({
          id: authData.user.id,
          name: name.trim(),
          email: email.trim().toLowerCase(),
        });

      if (profileError) {
        console.error("Failed to create profile:", profileError);
      }
    }

    return { user: authData.user, error: null };
  } catch (err: unknown) {
    return {
      user: null,
      error: err instanceof Error ? err.message : "Неизвестная ошибка",
    };
  }
}

/**
 * Вход в систему через Supabase Auth.
 */
export async function signIn(
  email: string,
  password: string,
): Promise<LoginResult> {
  try {
    const { data, error } = await supabase.auth.signInWithPassword({
      email: email.trim().toLowerCase(),
      password,
    });

    if (error) {
      return { user: null, error: error.message };
    }

    return { user: data.user, error: null };
  } catch (err: unknown) {
    return {
      user: null,
      error: err instanceof Error ? err.message : "Неизвестная ошибка",
    };
  }
}

/**
 * Выход из системы.
 */
export async function signOut(): Promise<void> {
  await supabase.auth.signOut();
}

/**
 * Получить текущего пользователя и его профиль.
 */
export async function getCurrentUser(): Promise<{
  user: User | null;
  profile: { name: string; email: string; avatar: string | null } | null;
  error: string | null;
}> {
  try {
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return { user: null, profile: null, error: authError?.message ?? null };
    }

    // Загружаем профиль из profiles
    const { data: profile, error: profileError } = await supabase
      .from("profiles")
      .select("name, email, avatar")
      .eq("id", user.id)
      .maybeSingle();

    if (profileError) {
      console.error("Failed to load profile:", profileError);
    }

    return { user, profile, error: null };
  } catch (err: unknown) {
    return {
      user: null,
      profile: null,
      error: err instanceof Error ? err.message : "Неизвестная ошибка",
    };
  }
}

/**
 * Обновить профиль пользователя.
 */
export async function updateProfile(
  userId: string,
  updates: { name?: string; email?: string; avatar?: string },
): Promise<{ error: string | null }> {
  try {
    const { error } = await supabase
      .from("profiles")
      .update({
        ...(updates.name !== undefined && { name: updates.name.trim() }),
        ...(updates.avatar !== undefined && { avatar: updates.avatar }),
        ...(updates.email !== undefined && {
          email: updates.email.trim().toLowerCase(),
        }),
      })
      .eq("id", userId);

    // Также обновляем email в auth.users если нужно
    if (updates.email !== undefined) {
      const { error: authError } = await supabase.auth.updateUser({
        email: updates.email.trim().toLowerCase(),
      });
      if (authError) {
        console.error("Failed to update auth email:", authError);
      }
    }

    return { error: error?.message ?? null };
  } catch (err: unknown) {
    return {
      error: err instanceof Error ? err.message : "Неизвестная ошибка",
    };
  }
}

/**
 * Слушатель изменений аутентификации.
 * Возвращает функцию для отписки.
 */
export function onAuthStateChange(
  callback: (
    event: "INIT_SESSION" | "SIGNED_IN" | "SIGNED_OUT" | "USER_UPDATED" | "PASSWORD_RECOVERY" | "TOKEN_REFRESHED" | "USER_DELETED",
    session: { user: { id: string } } | null,
  ) => void,
): { unsubscribe: () => void } {
  const { data: subscription } = supabase.auth.onAuthStateChange(callback);
  return {
    unsubscribe: () => subscription.subscription.unsubscribe(),
  };
}

/**
 * Получить текущую сессию.
 */
export async function getSession() {
  const {
    data: { session },
  } = await supabase.auth.getSession();
  return session;
}
