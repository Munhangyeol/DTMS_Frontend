# DTMS Frontend — Claude Code Guide

## 서비스 개요

**DTMS(Database Total Management System)** 는 데이터베이스 스키마를 ERD로 시각화하고,
실제 DB와 동기화하며, 마이그레이션을 관리하는 웹 기반 도구다.

- **타겟**: 백엔드 개발자, DBA
- **핵심 가치**:
  - ERD = 실제 DB 스키마와 항상 동기화
  - Spring Boot Starter 연동으로 프로젝트에 즉시 적용
  - 마이그레이션 이력 관리 및 위험도 분석

---

## 기술 스택

| 영역 | 기술 |
|------|------|
| 프레임워크 | Vue 3.5 + TypeScript |
| 번들러 | Vite 7 |
| 상태관리 | Pinia |
| 라우팅 | Vue Router 4 |
| HTTP | Axios |
| 단위 테스트 | Vitest |
| E2E | Playwright |
| 린트/포맷 | ESLint + Prettier |

---

## 프로젝트 구조

```
DTMS_Frontend/
├── CLAUDE.md
└── dtms-frontend/
    ├── src/
    │   ├── api/
    │   │   └── dtmsApi.ts        ← API 레이어 (baseURL: localhost:8080/api)
    │   ├── auth.ts               ← 인증 (localStorage, 세션 버전 v2)
    │   ├── router/
    │   │   └── index.ts          ← 라우팅 + 인증 가드
    │   ├── stores/
    │   │   └── counter.ts        ← Pinia 스토어 (현재 counter만 존재)
    │   ├── views/                ← 6개 페이지 뷰
    │   │   ├── LoginView.vue
    │   │   ├── ProjectListView.vue
    │   │   ├── ProjectDetailView.vue
    │   │   ├── WorkspaceListView.vue
    │   │   ├── DocsView.vue
    │   │   └── SettingsView.vue
    │   └── components/           ← 공용 컴포넌트
    │       ├── AppHeader.vue
    │       ├── ERDCanvas.vue
    │       ├── ProjectFormModal.vue
    │       └── SqlPreviewPanel.vue
    ├── package.json
    └── vite.config.ts
```

---

## 핵심 뷰 현황

| 뷰 | 기능 | 상태 |
|----|------|------|
| `LoginView` | 로그인 (admin1/mhg1018! → SUPERADMIN) | 하드코딩 계정 |
| `ProjectListView` | 프로젝트 목록 | 목 데이터 |
| `ProjectDetailView` | ERD 캔버스 + DDL 미리보기 | 핵심 기능 |
| `WorkspaceListView` | 워크스페이스 목록 | 목 데이터 |
| `DocsView` | 문서 라이브러리 | 목 데이터 |
| `SettingsView` | 계정/워크스페이스/마이그레이션/알림 설정 | 부분 구현 |

---

## 주요 컴포넌트

- **AppHeader**: 스티키 네비게이션 바 (Projects / Workspaces / Docs / Settings)
- **ERDCanvas**: 인터랙티브 ERD 에디터 (~1053줄) — 드래그, 관계선, 줌 지원
- **ProjectFormModal**: 프로젝트 생성 폼 (DB 연결 정보 포함)
- **SqlPreviewPanel**: DDL 미리보기 패널

---

## API 레이어 (`src/api/dtmsApi.ts`)

```
baseURL: http://localhost:8080/api
```

### 핵심 타입

```typescript
interface Project { id, name, description, dbType, connectionInfo, erdModel }
interface ErdModel { tables: ErdTable[], relations: ErdRelation[] }
interface ErdTable { id, name, columns: ErdColumn[] }
interface ErdColumn { id, name, type, primaryKey, nullable, unique }
interface ErdRelation { id, fromTableId, toTableId, type }
interface DbConnectionInfo { host, port, database, username, password }
type DbType = 'MYSQL' | 'POSTGRES'
```

### API 함수

| 함수 | 설명 |
|------|------|
| `createProject(data)` | 프로젝트 생성 |
| `fetchProjects()` | 프로젝트 목록 조회 |
| `fetchProject(id)` | 프로젝트 단건 조회 |
| `updateErd(id, model)` | ERD 저장 |
| `previewDdl(id)` | DDL 미리보기 |

---

## 인증 시스템 (`src/auth.ts`)

- **저장소**: `localStorage` (key: `dtms_current_user`)
- **세션 버전**: `SESSION_VERSION = "v2"` — 계정 체계 변경 시 버전을 올려 기존 세션 무효화
- **역할**: `SUPERADMIN` | `USER`
- **라우터 가드**: `public` 메타가 없는 모든 라우트는 로그인 필요

---

## 코딩 컨벤션

- **SFC 구문**: `<script setup lang="ts">` 사용 — Options API 금지
- **타입**: 인터페이스로 정의, `dtmsApi.ts`에서 export
- **스타일**: `<style scoped>` — CSS 모듈 미사용
- **색상 팔레트**: 블루 계열 (`#1d4ed8` primary), 그레이 계열
- **폰트**: Pretendard
- **반응형 브레이크포인트**: `768px` / `840px`

---

## 현재 개발 상태 (TODO)

- [ ] 대부분 뷰의 목 데이터 → 실제 API 연동 필요
- [ ] Pinia 스토어 미활용 (counter.ts만 존재) → 도메인 스토어 추가 필요
- [ ] 워크스페이스 생성 모달 미구현
- [ ] Migration 생성 워크플로우 미구현
- [ ] i18n 미적용 (전체 한국어 하드코딩)
- [ ] 로그인 → 향후 실제 인증 서버 연동 예정 (현재 하드코딩)

---

## 개발 명령어

```bash
cd dtms-frontend

npm run dev        # 개발 서버 (Vite, http://localhost:5173)
npm run build      # 타입체크 + 프로덕션 빌드
npm run lint       # ESLint
npm run format     # Prettier
npm run test:unit  # Vitest 단위 테스트
```
