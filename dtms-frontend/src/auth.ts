// src/auth.ts
export type UserRole = "SUPERADMIN" | "USER";

export interface AuthUser {
  email: string;
  role: UserRole;
}

const STORAGE_KEY = "dtms_current_user";

export function getCurrentUser(): AuthUser | null {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) return null;

  try {
    return JSON.parse(raw) as AuthUser;
  } catch (e) {
    console.warn("[auth] failed to parse current user", e);
    return null;
  }
}

export function setCurrentUser(user: AuthUser) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(user));
}

export function clearCurrentUser() {
  localStorage.removeItem(STORAGE_KEY);
}
