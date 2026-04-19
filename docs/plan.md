# DTMS Frontend — 개발 계획

## 개요

DTMS Frontend는 ERD 설계, DB 동기화, 마이그레이션 관리를 위한 웹 클라이언트다.
현재 UI 프로토타입 단계에서 실제 백엔드 연동 및 핵심 워크플로우 구현으로 전환하는 것이 목표다.

---

## 도메인 구조 (라우팅 기준)

```
User
└── Workspace  (/workspaces)
    └── Project  (/projects, /projects/:id)
        └── Schema / ERD  (ProjectDetailView)
```

---

## 개발 단계 로드맵

### Phase 1 — 인증 실제 연동

**목표**: 하드코딩 계정 제거, 실제 인증 서버 연동

| 항목 | 내용 |
|------|------|
| 로그인 API 연동 | `POST /api/auth/login` → JWT 토큰 수신 |
| 토큰 저장 | `localStorage` 또는 메모리 + `httpOnly` 쿠키 방식 결정 |
| Axios 인터셉터 | 요청 헤더에 `Authorization: Bearer <token>` 자동 추가 |
| 토큰 만료 처리 | 401 응답 시 로그인 화면으로 리다이렉트 |
| 회원가입 / 비밀번호 재설정 | 현재 플레이스홀더 → 실제 화면 구현 |
| 카카오 로그인 | `GET /api/auth/oauth2/kakao` → 카카오 인증 → 토큰 수신 |
| 구글 로그인 | `GET /api/auth/oauth2/google` → 구글 인증 → 토큰 수신 |
| OAuth 콜백 뷰 | `/auth/callback` 페이지 — URL 파라미터로 토큰 파싱 후 세션 저장 |

**관련 파일**: `src/auth.ts`, `src/views/LoginView.vue`, `src/views/OAuthCallbackView.vue`, `src/api/dtmsApi.ts`

---

### Phase 2 — Workspace 기능 완성

**목표**: Workspace CRUD 및 멤버/환경 관리 연동

| 항목 | 내용 |
|------|------|
| Workspace 목록 조회 | `GET /api/workspaces` 연동, 목 데이터 제거 |
| Workspace 생성 모달 | 현재 더미 모달 → 실제 `POST /api/workspaces` 연동 |
| Workspace 상세 / 수정 | 이름, 설명, 환경(dev/staging/prod), 승인 정책 편집 |
| 멤버 초대 / 목록 | `GET/POST /api/workspaces/:id/members` |
| 환경 필터링 | dev / staging / prod 필터 실제 동작 |
| Pinia 스토어 | `stores/workspace.ts` 생성, 선택된 workspace 전역 관리 |

**관련 파일**: `src/views/WorkspaceListView.vue`, `src/stores/`

---

### Phase 3 — Project 기능 완성

**목표**: Project CRUD 실제 API 연동

| 항목 | 내용 |
|------|------|
| 프로젝트 목록 조회 | `fetchProjects()` 연동, 목 데이터 제거 |
| 프로젝트 생성 | `ProjectFormModal` → `createProject()` 연동 |
| 프로젝트 편집 / 삭제 | `PUT /api/projects/:id`, `DELETE /api/projects/:id` |
| Workspace 귀속 | 생성 시 Workspace 선택 필드 추가 |
| Pinia 스토어 | `stores/project.ts` 생성, 현재 project 상태 관리 |

**관련 파일**: `src/views/ProjectListView.vue`, `src/components/ProjectFormModal.vue`

---

### Phase 4 — ERD 핵심 기능 완성

**목표**: ERD 편집 → DB 반영 전체 워크플로우 구현

| 항목 | 내용 |
|------|------|
| 프로젝트 로드 | `fetchProject(id)` → ERDCanvas에 모델 렌더링 |
| ERD 저장 | `updateErd(id, model)` 연동 (자동저장 or 수동저장) |
| DDL 미리보기 | `previewDdl(id)` → `SqlPreviewPanel` 실제 출력 |
| 테이블 추가 / 수정 / 삭제 | ERDCanvas 인터랙션 완성 |
| 컬럼 관리 | 타입, nullable, PK, unique 설정 UI |
| 관계선 관리 | FK 관계 추가 / 삭제 |
| DB 연결 테스트 | 연결 정보 입력 후 `POST /api/projects/:id/test-connection` |

**관련 파일**: `src/views/ProjectDetailView.vue`, `src/components/ERDCanvas.vue`, `src/components/SqlPreviewPanel.vue`

---

### Phase 5 — Migration 워크플로우

**목표**: Migration 생성 → 검토 → 적용 전체 흐름 구현

| 항목 | 내용 |
|------|------|
| Migration 생성 | ERD 변경 후 "Create Migration" → diff 계산 → 스크립트 생성 |
| Migration 미리보기 | 생성된 DDL/ALTER 문 확인 화면 |
| 위험도 분석 | 데이터 손실 가능성 등 위험 항목 표시 |
| 승인 워크플로우 | Workspace 정책에 따라 자동/수동 승인 분기 |
| Migration 이력 | `GET /api/projects/:id/migrations` 목록 조회 |
| Migration 적용 | `POST /api/projects/:id/migrations/:migId/apply` |

**관련 파일**: `src/views/ProjectDetailView.vue`, 신규 `MigrationPanel.vue` 또는 `MigrationListView.vue`

---

### Phase 7 — API Key 관리 UI

**목표**: moeum-spring-boot-starter 연동을 위한 API Key 발급·관리 UI 구현

| 항목 | 내용 |
|------|------|
| API Key 목록 조회 | `GET /api/workspaces/:id/api-keys` 연동 |
| API Key 발급 | `POST /api/workspaces/:id/api-keys` → 발급 직후 전체 키값 1회 표시 |
| Settings 탭 추가 | "API Keys" 사이드바 항목 + 전용 섹션 구현 |
| 키값 마스킹 | 목록에서는 앞 10자 + `...` + 끝 4자 표시 |
| 복사 버튼 | 클립보드 복사 + 2초 "복사됨" 피드백 |
| 사용 예시 | `application.yml` 설정 코드 블록 표시 |

**관련 파일**: `src/api/dtmsApi.ts`, `src/views/SettingsView.vue`

**완료 시점**: 2026-03-21

---

### Phase 6 — Docs / Settings 완성

**목표**: 문서 관리 및 설정 화면 실제 연동

| 항목 | 내용 |
|------|------|
| 문서 CRUD | `GET/POST/PUT/DELETE /api/workspaces/:id/docs` |
| 문서 검색 / 태그 필터 | 실제 필터링 로직 연동 |
| 계정 설정 저장 | 기본 Workspace 선택 저장 |
| Workspace 설정 | 운영자 전용: 승인 정책, 알림 이벤트 설정 |
| 알림 설정 | 어떤 이벤트에 알림을 받을지 설정 |

**관련 파일**: `src/views/DocsView.vue`, `src/views/SettingsView.vue`

---

## 신규 생성 필요 파일

| 파일 | 목적 |
|------|------|
| `src/stores/workspace.ts` | Workspace 상태 전역 관리 |
| `src/stores/project.ts` | 현재 Project 상태 관리 |
| `src/stores/auth.ts` | 인증 상태 Pinia로 이전 |
| `src/components/WorkspaceFormModal.vue` | Workspace 생성/수정 모달 |
| `src/components/MigrationPanel.vue` | Migration 생성/이력 패널 |
| `src/views/MigrationListView.vue` | Migration 이력 전용 뷰 (선택) |
| `src/views/OAuthCallbackView.vue` | OAuth 콜백 처리 (토큰 파싱 → 세션 저장 → 리다이렉트) |

---

## 기술 결정 사항 (미확정)

| 항목 | 선택지 | 비고 |
|------|--------|------|
| 토큰 저장 방식 | localStorage vs httpOnly 쿠키 | 보안 정책에 따라 결정 |
| ERD 자동저장 | debounce 자동저장 vs 수동 저장 버튼 | UX 고려 |
| Migration 승인 UI | 모달 vs 전용 페이지 | 워크플로우 복잡도에 따라 |
| i18n | vue-i18n 도입 여부 | 현재 전체 한국어 하드코딩 |

---

## API 엔드포인트 (예상)

```
baseURL: http://localhost:8080/api

# 인증
POST   /auth/login
POST   /auth/logout
POST   /auth/refresh

# Workspace
GET    /workspaces
POST   /workspaces
GET    /workspaces/:id
PUT    /workspaces/:id
DELETE /workspaces/:id
GET    /workspaces/:id/members
POST   /workspaces/:id/members

# Project
GET    /projects?workspaceId=
POST   /projects
GET    /projects/:id
PUT    /projects/:id
DELETE /projects/:id
POST   /projects/:id/test-connection

# ERD / DDL
PUT    /projects/:id/erd
GET    /projects/:id/ddl/preview

# Migration
POST   /projects/:id/migrations
GET    /projects/:id/migrations
POST   /projects/:id/migrations/:migId/apply

# Docs
GET    /workspaces/:id/docs
POST   /workspaces/:id/docs
PUT    /workspaces/:id/docs/:docId
DELETE /workspaces/:id/docs/:docId
```
