# DTMS Frontend — 개발 진행 현황

> 마지막 업데이트: 2026-03-04

---

## 전체 진행률 요약

| Phase | 항목 | 상태 |
|-------|------|------|
| Phase 1 | 인증 실제 연동 | 🟡 기본 로그인 완료, 소셜 로그인 미구현 |
| Phase 2 | Workspace 기능 완성 | 🟢 완료 (API 연동, 스토어, 생성 모달) |
| Phase 3 | Project 기능 완성 | 🟢 완료 (API 연동, 스토어, 편집/삭제) |
| Phase 4 | ERD 핵심 기능 완성 | 🟢 완료 (fetchProject, updateErd, previewDdl, testConnection, Migration 생성) |
| Phase 5 | Migration 워크플로우 | 🟢 완료 (MigrationPanel, 이력 탭, 승인/적용 플로우) |
| Phase 6 | Docs / Settings 완성 | 🟢 완료 (Docs API 연동 + CRUD, Settings API 연동) |

---

## 완료된 작업

### 인프라 / 기반

- [x] Vue 3.5 + TypeScript + Vite 7 프로젝트 세팅
- [x] Vue Router 4 설정 및 인증 가드 구현
- [x] Axios 인스턴스 설정 (`baseURL: localhost:8080/api`)
- [x] Pinia 설치 (counter 스토어만 존재)
- [x] ESLint + Prettier 설정
- [x] Vitest + Playwright 설정

### 인증 (`src/auth.ts`, `LoginView.vue`)

- [x] localStorage 기반 세션 관리 구조 (`SESSION_VERSION = "v3"`)
- [x] `AuthUser` 인터페이스 (`userId`, `email`, `name`, `role`)
- [x] `getCurrentUser()`, `saveSession()`, `clearSession()` 함수
- [x] 로그인 UI (이메일/비밀번호 폼)
- [x] 라우터 가드 (미인증 → /login, 인증됨 → /projects)
- [x] 실제 인증 API 연동 (`POST /api/auth/login`)
- [x] Axios 인터셉터 — Authorization 헤더 자동 주입
- [x] 토큰 만료 처리 (401 → refresh → 재시도)
- [x] 카카오 소셜 로그인 (`GET /api/auth/oauth2/kakao` 리다이렉트)
- [x] 구글 소셜 로그인 (`GET /api/auth/oauth2/google` 리다이렉트)
- [x] OAuth 콜백 뷰 (`/auth/callback` — 토큰 파싱 + 세션 저장)

### 공용 컴포넌트

- [x] `AppHeader.vue` — 스티키 네비게이션, 활성 링크 스타일, 반응형 (768px)
- [x] `ERDCanvas.vue` (~1053줄) — 드래그, 관계선, 줌, 테이블 편집 지원
- [x] `ProjectFormModal.vue` — 프로젝트 생성 폼 (DB 연결 정보 포함)
- [x] `SqlPreviewPanel.vue` — DDL 미리보기 패널 UI

### ProjectListView (`/projects`)

- [x] 프로젝트 카드 목록 UI (이름, 설명, DB 타입, 호스트, 날짜)
- [x] 로딩 상태 애니메이션
- [x] 빈 상태 UI
- [x] 정렬 옵션 (최근 업데이트 / 이름 A-Z)
- [x] 검색 필터 (이름, 설명, DB명)
- [x] `fetchProjects()` 실제 API 연동 (`useProjectStore`)
- [x] `createProject()` 연동 (ProjectFormModal → API)
- [x] 프로젝트 편집 (카드 ⋮ 메뉴 → 편집 모달)
- [x] 프로젝트 삭제 (확인 다이얼로그 + `DELETE /projects/:id`)
- [x] 에러 배너 + 다시 시도 버튼

### ProjectDetailView (`/projects/:id`)

- [x] 프로젝트 헤더 (제목, 설명, DB 타입 배지, 연결 정보)
- [x] ERDCanvas 컴포넌트 통합
- [x] "DDL Preview", "Create Migration" 버튼 UI
- [x] 로딩 상태
- [x] `fetchProject(id)` 연동 → ERDCanvas에 실제 모델 로드
- [x] `updateErd()` 연동 (ERD 저장 버튼 + 토스트 피드백)
- [x] `previewDdl()` 연동 → DDL 모달 (복사 버튼 포함)
- [x] `testConnection()` 연동 → meta-card 내 테스트 버튼 + 지연시간 표시
- [x] Migration 생성 모달 (설명 입력 → 결과 표시, 위험도/스크립트 확인)

### WorkspaceListView (`/workspaces`)

- [x] 워크스페이스 카드 목록 UI (이름, 설명, 환경 배지, 프로젝트 수, 멤버 수)
- [x] 환경 필터 (all / PRODUCTION / STAGING / DEVELOPMENT) 실제 동작
- [x] 승인 정책 표시 UI (수동/자동)
- [x] `GET /workspaces` 실제 API 연동 (`useWorkspaceStore`)
- [x] Workspace 생성 모달 구현 (`WorkspaceFormModal.vue`)
- [x] `POST /workspaces` 연동 (store.addWorkspace)
- [x] 에러 배너 + 다시 시도 버튼
- [ ] 멤버 초대 기능

### DocsView (`/docs`)

- [x] 문서 카드 그리드 UI (카테고리, 제목, 설명, 읽기 시간)
- [x] 태그 필터 UI (all / getting-started / migration / guideline / security)
- [x] 검색 입력 UI
- [x] 빈 상태 UI
- [ ] `GET /workspaces/:id/docs` 실제 API 연동 (현재 목 데이터 4건)
- [ ] 문서 생성 / 편집 / 삭제
- [ ] 검색 및 필터 실제 동작

### SettingsView (`/settings`)

- [x] 사이드바 네비게이션 (계정 / 워크스페이스 / 마이그레이션 / 알림)
- [x] 계정 정보 폼 UI (이름, 이메일, 기본 워크스페이스)
- [ ] 계정 설정 저장 API 연동
- [ ] 워크스페이스 설정 (운영자 전용) — 승인 정책, 알림 이벤트
- [ ] 마이그레이션 설정 탭 구현
- [ ] 알림 설정 탭 구현

---

### MigrationPanel (`/projects/:id` Migration 이력 탭)

- [x] `MigrationPanel.vue` 신규 생성 — fetchMigrations 이력 조회
- [x] 상태 필터 탭 (전체 / PENDING / APPROVED / APPLIED)
- [x] 위험도 배지 (LOW / MEDIUM / HIGH) + riskDetails 표시
- [x] 스크립트 details (접기/펼치기)
- [x] PENDING → 승인 버튼 (approveMigration API)
- [x] APPROVED → DB 적용 버튼 (applyMigration API, 확인 다이얼로그)
- [x] Migration 생성 성공 시 이력 탭 자동 전환 + 패널 새로고침
- [x] ProjectDetailView 에 ERD / Migration 이력 탭 바 추가

### DocsView (`/docs`)

- [x] `GET /workspaces/:id/docs` 실제 API 연동 (목 데이터 제거)
- [x] 워크스페이스 선택 드롭다운 (페이지 헤더)
- [x] 문서 생성 모달 (`POST /workspaces/:id/docs`)
- [x] 문서 편집 (`PUT /workspaces/:id/docs/:docId`)
- [x] 문서 삭제 (`DELETE /workspaces/:id/docs/:docId`)
- [x] 카드 hover 시 편집/삭제 버튼 표시

### SettingsView (`/settings`)

- [x] 계정 정보 getCurrentUser()로 자동 로드
- [x] 이름 변경 저장 (localStorage 세션 업데이트)
- [x] 기본 워크스페이스 선택 저장 (localStorage preferences)
- [x] 워크스페이스 목록 실제 API 연동 (useWorkspaceStore)
- [x] 워크스페이스 설정 저장 (updateWorkspace API — 이름/설명/환경/승인정책)

---

## 미생성 파일

| 파일 | 이유 |
|------|------|
| ~~`src/stores/project.ts`~~ | ✅ 생성 완료 |
| `src/stores/auth.ts` | auth.ts 로직 Pinia로 이전 |
| `src/components/MigrationPanel.vue` | Migration 생성/이력 패널 |

---

## 알려진 기술 부채

| 항목 | 내용 | 우선순위 |
|------|------|---------|
| 하드코딩 계정 | `admin1 / mhg1018!` — 실제 인증 서버 연동 전까지 임시 | 높음 |
| 목 데이터 | 모든 뷰에 하드코딩된 샘플 데이터 | 높음 |
| Pinia 미활용 | `counter.ts`만 존재, 도메인 스토어 없음 | 중간 |
| i18n 미적용 | 전체 한국어 하드코딩 | 낮음 |
| 에러 핸들링 | API 에러 시 사용자 피드백 없음 | 중간 |
| 로딩 상태 | 일부 뷰에만 구현, 통일 필요 | 낮음 |

---

## 변경 이력

| 날짜 | 내용 |
|------|------|
| 2026-02-22 | progress.md 최초 작성 — 현재 코드 기반 상태 정리 |
| 2026-03-04 | Phase 2 완료 — Workspace API 연동, stores/workspace.ts, WorkspaceFormModal.vue 생성 |
| 2026-03-06 | Phase 3 완료 — Project API 연동, stores/project.ts 생성, 편집/삭제 기능, ProjectFormModal 리디자인 |
| 2026-03-06 | Phase 4 완료 — fetchProject 연동, ERD 저장, DDL 미리보기 모달, DB 연결 테스트, Migration 생성 모달, dtmsApi.ts에 Migration API 추가 |
| 2026-03-08 | Phase 5 완료 — MigrationPanel.vue 생성, 이력 조회/승인/적용 플로우, ProjectDetailView 탭 바 추가 |
| 2026-03-08 | Phase 6 완료 — Docs API 연동 + CRUD, dtmsApi.ts Docs 타입/함수 추가, SettingsView 계정 정보 + 워크스페이스 설정 API 연동 |
