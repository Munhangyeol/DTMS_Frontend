# moeum

**moeum**은 ERD와 실제 DB를 항상 동기화 상태로 유지하는 DB 스키마 통합 관리 플랫폼입니다.
GUI에서 ERD를 수정하면 DDL이 자동 생성되고, 모든 변경은 검증된 Migration으로 관리됩니다.

---

## 핵심 가치

- **ERD = 실제 DB 스키마** — ERD 수정이 곧 DDL, 수동 작성 없음
- **환경별 승인 게이트** — Development / Staging / Production을 분리하고, 위험 변경은 승인 없이 배포 불가
- **Spring Boot Starter 연동** — 의존성 한 줄로 서비스 DB를 자동 등록
- **Migration 이력 관리** — 모든 스키마 변경은 위험도 분석과 함께 버전 관리

---

## 기능

### 1. 로그인 & 회원가입 기능
- 자제 회원가입 로그인 기능
- sso(카카오,구글) 기반 회원가입 로그인 기능

<img width="1650" height="859" alt="image" src="https://github.com/user-attachments/assets/78c8e1e2-35c1-4a49-823f-976672e8c442" />

### 2. Moeum 메인 화면
- 모음이 어떤 가치를 제공하는지를 보여주는 화면
<img width="1924" height="771" alt="image" src="https://github.com/user-attachments/assets/d003c8ed-bffc-4b59-904f-1147615b75a5" />
<img width="1852" height="833" alt="image" src="https://github.com/user-attachments/assets/e34fa24c-c787-46a1-a0c2-ad764d944915" />
<img width="1541" height="931" alt="image" src="https://github.com/user-attachments/assets/a6cc4973-c5bb-4f36-acc0-67b1f1e00a4e" />
<img width="1560" height="981" alt="image" src="https://github.com/user-attachments/assets/388d0a47-6038-49de-b709-cd63a6bccfc1" />
<img width="1716" height="921" alt="image" src="https://github.com/user-attachments/assets/f56ea21c-033b-417f-98cd-d9e0a90f262e" />




### 3. 워크스페이스 관리
- 개인 또는 팀 단위 워크스페이스 생성
- Development / Staging / Production 환경별 분리
- 워크스페이스 단위 멤버 초대 및 권한 관리
- 승인 정책 설정 (자동 승인 / 수동 승인)

<img width="1600" height="900" alt="image" src="https://github.com/user-attachments/assets/116cc046-abf4-4972-ab65-baa21854a41e" />
<img width="1892" height="943" alt="image" src="https://github.com/user-attachments/assets/cebd2da4-d727-46c9-8127-fbaead2a95b7" />

### 4. 프로젝트 단위 DB 관리
- 워크스페이스 내 프로젝트 생성 및 목록 조회
- 여러 서비스의 DB 구조를 프로젝트 단위로 분리 관리
- DB 타입(MySQL / PostgreSQL), Host, Port, Database Name 등 연결 정보 관리

<img width="1542" height="907" alt="image" src="https://github.com/user-attachments/assets/bf48f776-130a-46f3-9ddc-b516e50012e0" />


### 5. ERD 시각화 및 편집
- 인터랙티브 ERD Canvas — 드래그, 관계선, 줌 지원
- 테이블·컬럼 추가/수정/삭제 (타입, nullable, PK, unique 설정)
- FK 관계선 관리
- ERD 수정 즉시 DDL 미리보기

<img width="1914" height="995" alt="image" src="https://github.com/user-attachments/assets/d1e037f8-2b16-4ccd-b60a-47e6fe1f7a4f" />

### 6. Migration 워크플로우
- ERD 변경 → diff 계산 → Migration 스크립트 자동 생성
- 위험도 분석 (LOW / MEDIUM / HIGH) — 데이터 손실 가능성 사전 표시
- Workspace 정책에 따라 자동/수동 승인 분기
- Migration 이력 조회 및 적용

```sql
-- Migration #23  2024-03-15
-- Risk: MEDIUM ⚠

ALTER TABLE orders
  ADD COLUMN coupon_id BIGINT NULL,
  ADD COLUMN discount_amount DECIMAL(10,2) DEFAULT 0;

ALTER TABLE users
  MODIFY COLUMN email VARCHAR(320) NOT NULL;  -- ⚠ 데이터 검증 필요

CREATE INDEX idx_orders_coupon
  ON orders (coupon_id);
```

### 7. Spring Boot 자동 등록

의존성 한 줄로 애플리케이션 기동 시 DB 메타데이터를 수집해 moeum에 자동 등록합니다.

```groovy
implementation 'io.moeum:moeum-spring-boot-starter:1.0.0'
```

### 8. 문서 관리
- 워크스페이스별 문서 작성 및 관리
- DB 설계 의도, 정책, 규칙 등을 문서로 정리
- ERD 및 Migration 이력과 함께 맥락 관리

<img width="1886" height="967" alt="image" src="https://github.com/user-attachments/assets/a62219a4-79fa-4d5a-b3b9-fbae9984be4c" />

---

## 기존 방식과 moeum의 차이

| | 기존 방식 | moeum |
|---|---|---|
| ERD → DDL | 수동 작성 | ERD 수정이 곧 DDL |
| 환경 간 스키마 추적 | 언제 달라졌는지 파악 어려움 | 환경별 Workspace로 구조 불일치 방지 |
| 스키마 변경 배포 | ALTER TABLE을 메시지로 공유 후 수동 실행 | Migration 이력과 승인 체계로 안전한 배포 |
| 서비스 DB 파악 | 신규 인원 투입 시 많은 시간 소요 | 라이브 ERD로 즉시 확인 |

---

## 기술 스택

### Frontend
- **Vue 3.5** + **TypeScript**
- **Vite 7**
- **Pinia** (상태 관리)
- **Vue Router 4**
- **Axios**

### Backend
- **Java 17** + **Spring Boot 3.4.x**
- **Spring Security (JWT 인증)**
- **Spring Data JPA**

### Database
- **MySQL 8.0** / **PostgreSQL**

### DevOps / Infra
- **Docker**
- **GitHub Actions (CI/CD)**

---

## 개발 명령어

```bash
cd dtms-frontend

npm run dev        # 개발 서버 (http://localhost:5173)
npm run build      # 타입체크 + 프로덕션 빌드
npm run lint       # ESLint
npm run format     # Prettier
npm run test:unit  # Vitest 단위 테스트
```

---

## 도메인 구조

```
User
└── Workspace  (/workspaces)
    └── Project  (/projects, /projects/:id)
        ├── ERD Canvas  (스키마 설계 및 시각화)
        ├── Migration   (변경 이력 및 배포)
        └── Docs        (설계 문서)
```
