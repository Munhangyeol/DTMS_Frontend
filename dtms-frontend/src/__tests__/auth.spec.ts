import { describe, it, expect, beforeEach } from 'vitest'
import {
  getAccessToken,
  getRefreshToken,
  getCurrentUser,
  saveSession,
  updateAccessToken,
  clearSession,
  type AuthUser,
} from '@/auth'

const MOCK_USER: AuthUser = {
  userId: 'user-001',
  email: 'test@dtms.io',
  name: '홍길동',
  role: 'USER',
}

describe('auth', () => {
  beforeEach(() => {
    localStorage.clear()
  })

  // ────────────────────────────────────────────────
  describe('saveSession()', () => {
    it('accessToken, refreshToken, user를 localStorage에 저장한다', () => {
      saveSession('acc-tok', 'ref-tok', MOCK_USER)

      expect(localStorage.getItem('dtms_access_token')).toBe('acc-tok')
      expect(localStorage.getItem('dtms_refresh_token')).toBe('ref-tok')
      expect(JSON.parse(localStorage.getItem('dtms_current_user')!)).toEqual(MOCK_USER)
    })

    it('세션 버전을 v3으로 기록한다', () => {
      saveSession('tok', 'rtok', MOCK_USER)

      expect(localStorage.getItem('dtms_session_version')).toBe('v3')
    })
  })

  // ────────────────────────────────────────────────
  describe('getAccessToken()', () => {
    it('저장된 accessToken을 반환한다', () => {
      saveSession('acc-tok', 'ref-tok', MOCK_USER)

      expect(getAccessToken()).toBe('acc-tok')
    })

    it('토큰이 없으면 null을 반환한다', () => {
      expect(getAccessToken()).toBeNull()
    })

    it('세션 버전이 이전 버전(v2)이면 초기화 후 null을 반환한다', () => {
      localStorage.setItem('dtms_session_version', 'v2')
      localStorage.setItem('dtms_access_token', 'old-token')

      expect(getAccessToken()).toBeNull()
      expect(localStorage.getItem('dtms_access_token')).toBeNull()
    })
  })

  // ────────────────────────────────────────────────
  describe('getRefreshToken()', () => {
    it('저장된 refreshToken을 반환한다', () => {
      saveSession('acc-tok', 'ref-tok', MOCK_USER)

      expect(getRefreshToken()).toBe('ref-tok')
    })

    it('토큰이 없으면 null을 반환한다', () => {
      expect(getRefreshToken()).toBeNull()
    })

    it('세션 버전이 이전 버전이면 null을 반환한다', () => {
      localStorage.setItem('dtms_session_version', 'v1')
      localStorage.setItem('dtms_refresh_token', 'stale-refresh')

      expect(getRefreshToken()).toBeNull()
    })
  })

  // ────────────────────────────────────────────────
  describe('getCurrentUser()', () => {
    it('저장된 유저 정보를 반환한다', () => {
      saveSession('tok', 'rtok', MOCK_USER)

      expect(getCurrentUser()).toEqual(MOCK_USER)
    })

    it('유저 정보가 없으면 null을 반환한다', () => {
      expect(getCurrentUser()).toBeNull()
    })

    it('유저 정보가 손상됐으면 null을 반환한다', () => {
      localStorage.setItem('dtms_session_version', 'v3')
      localStorage.setItem('dtms_current_user', 'not-valid-json{{{')

      expect(getCurrentUser()).toBeNull()
    })
  })

  // ────────────────────────────────────────────────
  describe('updateAccessToken()', () => {
    it('accessToken만 교체하고 refreshToken은 유지한다', () => {
      saveSession('old-acc', 'ref-tok', MOCK_USER)

      updateAccessToken('new-acc')

      expect(getAccessToken()).toBe('new-acc')
      expect(getRefreshToken()).toBe('ref-tok')
    })

    it('유저 정보는 변경하지 않는다', () => {
      saveSession('old-acc', 'ref-tok', MOCK_USER)

      updateAccessToken('new-acc')

      expect(getCurrentUser()).toEqual(MOCK_USER)
    })
  })

  // ────────────────────────────────────────────────
  describe('clearSession()', () => {
    it('accessToken, refreshToken, user 모두 삭제한다', () => {
      saveSession('tok', 'rtok', MOCK_USER)

      clearSession()

      expect(getAccessToken()).toBeNull()
      expect(getRefreshToken()).toBeNull()
      expect(getCurrentUser()).toBeNull()
    })

    it('이미 비어있는 상태에서 호출해도 에러가 없다', () => {
      expect(() => clearSession()).not.toThrow()
    })
  })

  // ────────────────────────────────────────────────
  describe('SESSION_VERSION 마이그레이션', () => {
    it('버전 불일치 시 access/refresh/user 키를 모두 제거한다', () => {
      localStorage.setItem('dtms_session_version', 'v2')
      localStorage.setItem('dtms_access_token', 'stale-access')
      localStorage.setItem('dtms_refresh_token', 'stale-refresh')
      localStorage.setItem('dtms_current_user', JSON.stringify(MOCK_USER))

      // 조회 호출이 마이그레이션을 트리거
      getAccessToken()

      expect(localStorage.getItem('dtms_access_token')).toBeNull()
      expect(localStorage.getItem('dtms_refresh_token')).toBeNull()
      expect(localStorage.getItem('dtms_current_user')).toBeNull()
    })

    it('마이그레이션 후 버전 키는 v3으로 업데이트된다', () => {
      localStorage.setItem('dtms_session_version', 'v2')

      getAccessToken()

      expect(localStorage.getItem('dtms_session_version')).toBe('v3')
    })
  })
})
