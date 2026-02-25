import { describe, it, expect, vi, beforeEach } from 'vitest'

// ────────────────────────────────────────────────
// vi.hoisted()로 mock 변수를 호이스팅과 함께 선언
// (vi.mock 팩토리는 파일 최상단으로 호이스팅되므로
//  일반 let/const 선언보다 먼저 실행됨)
// ────────────────────────────────────────────────
const { mockPost, mockGet, mockPut, mockAxiosInstance } = vi.hoisted(() => {
  const mockPost = vi.fn()
  const mockGet = vi.fn()
  const mockPut = vi.fn()
  const mockAxiosInstance = {
    interceptors: {
      request: { use: vi.fn() },
      response: { use: vi.fn() },
    },
    post: mockPost,
    get: mockGet,
    put: mockPut,
  }
  return { mockPost, mockGet, mockPut, mockAxiosInstance }
})

vi.mock('axios', () => ({
  default: {
    create: vi.fn(() => mockAxiosInstance),
  },
}))

// auth 모듈 모킹 — 부수효과(localStorage 조작)를 격리
vi.mock('@/auth', () => ({
  getAccessToken: vi.fn(() => null),
  getRefreshToken: vi.fn(() => null),
  updateAccessToken: vi.fn(),
  clearSession: vi.fn(),
  saveSession: vi.fn(),
}))

import { login, logout, fetchProjects, fetchProject, createProject } from '@/api/dtmsApi'
import * as authModule from '@/auth'

// ────────────────────────────────────────────────
// 헬퍼: 인터셉터를 우회하는 mock이므로 res.data에 직접 데이터를 넣는다
// ────────────────────────────────────────────────
function resolveWith(data: unknown) {
  return { data }
}

describe('dtmsApi', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  // ────────────────────────────────────────────────
  describe('login()', () => {
    const MOCK_RESULT = {
      accessToken: 'new-access',
      refreshToken: 'new-refresh',
      user: { userId: 'u1', email: 'test@dtms.io', name: '홍길동', role: 'USER' as const },
    }

    it('API 성공 시 saveSession을 호출한다', async () => {
      mockPost.mockResolvedValue(resolveWith(MOCK_RESULT))

      await login({ email: 'test@dtms.io', password: 'pass' })

      expect(authModule.saveSession).toHaveBeenCalledWith(
        MOCK_RESULT.accessToken,
        MOCK_RESULT.refreshToken,
        MOCK_RESULT.user,
      )
    })

    it('POST /auth/login 엔드포인트를 올바른 body로 호출한다', async () => {
      mockPost.mockResolvedValue(resolveWith(MOCK_RESULT))

      await login({ email: 'a@b.com', password: '1234' })

      expect(mockPost).toHaveBeenCalledWith('/auth/login', {
        email: 'a@b.com',
        password: '1234',
      })
    })

    it('401 응답 시 에러를 그대로 throw하고 saveSession을 호출하지 않는다', async () => {
      const err = { response: { status: 401 } }
      mockPost.mockRejectedValue(err)

      await expect(login({ email: 'bad@b.com', password: 'wrong' })).rejects.toMatchObject(err)
      expect(authModule.saveSession).not.toHaveBeenCalled()
    })
  })

  // ────────────────────────────────────────────────
  describe('logout()', () => {
    it('POST /auth/logout을 호출한다', async () => {
      mockPost.mockResolvedValue(resolveWith(null))

      await logout()

      expect(mockPost).toHaveBeenCalledWith('/auth/logout')
    })

    it('API 성공 시 clearSession을 호출한다', async () => {
      mockPost.mockResolvedValue(resolveWith(null))

      await logout()

      expect(authModule.clearSession).toHaveBeenCalledOnce()
    })

    it('API 실패해도 clearSession은 반드시 호출한다 (finally 보장)', async () => {
      mockPost.mockRejectedValue(new Error('Network Error'))

      // try-finally이므로 에러는 전파되지만 clearSession은 실행됨
      await expect(logout()).rejects.toThrow('Network Error')

      expect(authModule.clearSession).toHaveBeenCalledOnce()
    })
  })

  // ────────────────────────────────────────────────
  describe('fetchProjects()', () => {
    it('GET /projects를 호출하고 data를 반환한다', async () => {
      const projects = [{ id: 1, name: 'User Service DB' }]
      mockGet.mockResolvedValue(resolveWith(projects))

      const result = await fetchProjects()

      expect(mockGet).toHaveBeenCalledWith('/projects')
      expect(result).toEqual(projects)
    })
  })

  // ────────────────────────────────────────────────
  describe('fetchProject()', () => {
    it('GET /projects/:id를 호출하고 data를 반환한다', async () => {
      const project = { id: 42, name: 'Order DB' }
      mockGet.mockResolvedValue(resolveWith(project))

      const result = await fetchProject(42)

      expect(mockGet).toHaveBeenCalledWith('/projects/42')
      expect(result).toEqual(project)
    })
  })

  // ────────────────────────────────────────────────
  describe('createProject()', () => {
    it('POST /projects를 올바른 payload로 호출한다', async () => {
      const payload = {
        name: 'New Project',
        workspaceId: 1,
        dbConnection: {
          dbType: 'MYSQL' as const,
          host: 'localhost',
          port: 3306,
          databaseName: 'mydb',
          username: 'root',
          password: 'secret',
        },
      }
      mockPost.mockResolvedValue(resolveWith({ id: 10, ...payload }))

      await createProject(payload)

      expect(mockPost).toHaveBeenCalledWith('/projects', payload)
    })
  })
})
