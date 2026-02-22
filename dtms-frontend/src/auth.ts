// src/auth.ts
export type UserRole = "SUPERADMIN" | "USER";

export interface AuthUser {
  email: string;
  role: UserRole;
}

const STORAGE_KEY = "dtms_current_user";
// 계정 체계가 바뀔 때마다 버전을 올리면 기존 세션이 자동 무효화됨
const SESSION_VERSION = "v2";
const SESSION_VERSION_KEY = "dtms_session_version";

export function getCurrentUser(): AuthUser | null {
  // 세션 버전이 다르면 기존 데이터 초기화
  if (localStorage.getItem(SESSION_VERSION_KEY) !== SESSION_VERSION) {
    localStorage.removeItem(STORAGE_KEY);
    localStorage.setItem(SESSION_VERSION_KEY, SESSION_VERSION);
    return null;
  }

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
  localStorage.setItem(SESSION_VERSION_KEY, SESSION_VERSION);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(user));
}

export function clearCurrentUser() {
  localStorage.removeItem(STORAGE_KEY);
}
