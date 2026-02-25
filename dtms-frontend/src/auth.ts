// src/auth.ts
export type UserRole = 'SUPERADMIN' | 'USER';

export interface AuthUser {
  userId: string;
  email: string;
  name: string;
  role: UserRole;
}

const TOKEN_KEY = 'dtms_access_token';
const REFRESH_TOKEN_KEY = 'dtms_refresh_token';
const USER_KEY = 'dtms_current_user';
// 계정 체계가 바뀔 때마다 버전을 올리면 기존 세션이 자동 무효화됨
// v3: 실제 JWT 기반 인증으로 전환
const SESSION_VERSION = 'v3';
const SESSION_VERSION_KEY = 'dtms_session_version';

function migrateIfNeeded() {
  if (localStorage.getItem(SESSION_VERSION_KEY) !== SESSION_VERSION) {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(REFRESH_TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    localStorage.setItem(SESSION_VERSION_KEY, SESSION_VERSION);
  }
}

export function getAccessToken(): string | null {
  migrateIfNeeded();
  return localStorage.getItem(TOKEN_KEY);
}

export function getRefreshToken(): string | null {
  migrateIfNeeded();
  return localStorage.getItem(REFRESH_TOKEN_KEY);
}

export function getCurrentUser(): AuthUser | null {
  migrateIfNeeded();
  const raw = localStorage.getItem(USER_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as AuthUser;
  } catch (e) {
    console.warn('[auth] failed to parse current user', e);
    return null;
  }
}

export function saveSession(accessToken: string, refreshToken: string, user: AuthUser) {
  localStorage.setItem(SESSION_VERSION_KEY, SESSION_VERSION);
  localStorage.setItem(TOKEN_KEY, accessToken);
  localStorage.setItem(REFRESH_TOKEN_KEY, refreshToken);
  localStorage.setItem(USER_KEY, JSON.stringify(user));
}

export function updateAccessToken(accessToken: string) {
  localStorage.setItem(TOKEN_KEY, accessToken);
}

export function clearSession() {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(REFRESH_TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
}
