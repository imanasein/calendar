import type { AuthChangeEvent, Session, User } from "@supabase/supabase-js";
import { supabase } from "./supabaseClient";

export interface Profile {
  name: string;
  email: string;
  avatar: string | null;
}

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
  const normalizedEmail = email.trim().toLowerCase();
  const trimmedName = name.trim();

  try {
    const { data: authData, error: authError } = await supabase.auth.signUp({
      email: normalizedEmail,
      password,
      options: {
        data: {
          name: trimmedName,
        },
      },
    });

    if (authError) {
      return { user: null, error: authError.message };
    }

    // Создаём запись в profiles (если сессия уже активна; иначе лучше делать триггером в БД)
    if (authData.user && authData.session) {
      const { error: profileError } = await supabase.from("profiles").insert({
        id: authData.user.id,
        name: trimmedName,
        email: normalizedEmail,
      } as never);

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
  profile: Profile | null;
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

    const { data: profile, error: profileError } = await supabase
      .from("profiles")
      .select("name, email, avatar")
      .eq("id", user.id)
      .maybeSingle<Profile>();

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
  updates: { name?: string; email?: string; avatar?: string | null },
): Promise<{ error: string | null }> {
  try {
    const payload: Partial<Profile> = {
      ...(updates.name !== undefined && { name: updates.name.trim() }),
      ...(updates.avatar !== undefined && { avatar: updates.avatar }),
      ...(updates.email !== undefined && {
        email: updates.email.trim().toLowerCase(),
      }),
    };

    const { error } = await supabase
      .from("profiles")
      .update(payload as never)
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
  callback: (event: AuthChangeEvent, session: Session | null) => void,
): { unsubscribe: () => void } {
  const {
    data: { subscription },
  } = supabase.auth.onAuthStateChange(callback);

  return {
    unsubscribe: () => subscription.unsubscribe(),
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
