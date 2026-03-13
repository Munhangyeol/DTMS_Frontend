# DTMS API Protocol

> baseURL: `http://localhost:8080/api`
>
> 인증이 필요한 API는 요청 헤더에 `Authorization: Bearer <accessToken>` 포함

---

## 도메인: Auth (인증)

### 로그인

- **URL**: `/api/auth/login`
- **Method**: `POST`
- **Description**: 이메일/비밀번호로 로그인하여 JWT 토큰 발급
- **Auth**: 불필요
- **Request Body**:

```json
{
  "email": "admin@dtms.io",
  "password": "Password123!"
}
```

- **Response (성공)**:

```json
{
  "success": true,
  "message": "로그인에 성공했습니다.",
  "data": {
    "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "user": {
      "userId": "550e8400-e29b-41d4-a716-446655440000",
      "email": "admin@dtms.io",
      "name": "홍길동",
      "role": "SUPERADMIN"
    }
  }
}
```

- **Error Codes**:
  1. `401 INVALID_CREDENTIALS` — 이메일 또는 비밀번호 불일치
  2. `400 MISSING_FIELD` — 필수 필드 누락

---

### 회원가입

- **URL**: `/api/auth/signup`
- **Method**: `POST`
- **Description**: 이름/이메일/비밀번호로 새 계정 생성
- **Auth**: 불필요
- **Request Body**:

```json
{
  "name": "홍길동",
  "email": "newuser@dtms.io",
  "password": "Password123!"
}
```

- **Response (성공)**:

```json
{
  "success": true,
  "message": "회원가입이 완료되었습니다."
}
```

- **Error Codes**:
  1. `400 MISSING_FIELD` — 필수 필드(`name`, `email`, `password`) 누락
  2. `409 DUPLICATE_EMAIL` — 이미 사용 중인 이메일

---

### 로그아웃

- **URL**: `/api/auth/logout`
- **Method**: `POST`
- **Description**: 현재 세션 토큰 무효화
- **Auth**: 필요
- **Request Body**: 없음

- **Response (성공)**:

```json
{
  "success": true,
  "message": "로그아웃되었습니다."
}
```

- **Error Codes**:
  1. `401 UNAUTHORIZED` — 유효하지 않은 토큰

---

### 토큰 갱신

- **URL**: `/api/auth/refresh`
- **Method**: `POST`
- **Description**: refreshToken으로 accessToken 재발급
- **Auth**: 불필요
- **Request Body**:

```json
{
  "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

- **Response (성공)**:

```json
{
  "success": true,
  "message": "토큰이 갱신되었습니다.",
  "data": {
    "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

- **Error Codes**:
  1. `401 INVALID_REFRESH_TOKEN` — 만료되었거나 유효하지 않은 refreshToken

---

### 카카오 로그인 시작

- **URL**: `/api/auth/oauth2/kakao`
- **Method**: `GET`
- **Description**: 카카오 OAuth 2.0 인증 페이지로 리다이렉트. 브라우저에서 직접 호출
- **Auth**: 불필요
- **Request Body**: 없음

- **동작**: 서버가 카카오 로그인 페이지(`https://kauth.kakao.com/oauth/authorize?...`)로 HTTP 302 리다이렉트

---

### 구글 로그인 시작

- **URL**: `/api/auth/oauth2/google`
- **Method**: `GET`
- **Description**: 구글 OAuth 2.0 인증 페이지로 리다이렉트. 브라우저에서 직접 호출
- **Auth**: 불필요
- **Request Body**: 없음

- **동작**: 서버가 구글 로그인 페이지(`https://accounts.google.com/o/oauth2/auth?...`)로 HTTP 302 리다이렉트

---

### OAuth 콜백 (서버 → 프론트엔드)

- **URL**: `/api/auth/oauth2/callback` *(백엔드 내부 처리 — 프론트에서 직접 호출 안 함)*
- **Description**: 카카오/구글이 인증 코드를 백엔드로 전달 → 백엔드가 JWT 발급 후 프론트엔드 콜백 URL로 리다이렉트

- **최종 리다이렉트 (성공)**:

```
http://localhost:5173/auth/callback
  ?accessToken=eyJhbGci...
  &refreshToken=eyJhbGci...
  &userId=550e8400-...
  &email=user@kakao.com
  &name=홍길동
  &role=USER
```

- **최종 리다이렉트 (실패)**:

```
http://localhost:5173/auth/callback?error=oauth_failed
```

---

## 도메인: Workspace (워크스페이스)

### 워크스페이스 목록 조회

- **URL**: `/api/workspaces`
- **Method**: `GET`
- **Description**: 현재 로그인 유저가 속한 워크스페이스 목록 조회
- **Auth**: 필요
- **Request Body**: 없음

- **Response (성공)**:

```json
{
  "success": true,
  "data": [
    {
      "workspaceId": 1,
      "name": "백엔드팀",
      "description": "메인 서비스 DB 관리",
      "environment": "PRODUCTION",
      "projectCount": 3,
      "memberCount": 5,
      "approvalPolicy": "MANUAL",
      "lastActivityAt": "2026-02-20T10:30:00Z",
      "createdAt": "2025-01-15T09:00:00Z"
    }
  ]
}
```

- **Error Codes**:
  1. `401 UNAUTHORIZED` — 인증 토큰 없음 또는 만료

---

### 워크스페이스 생성

- **URL**: `/api/workspaces`
- **Method**: `POST`
- **Description**: 새 워크스페이스 생성. 생성자는 자동으로 운영자(OWNER) 역할 부여
- **Auth**: 필요
- **Request Body**:

```json
{
  "name": "프론트엔드팀",
  "description": "프론트 서비스 DB 관리",
  "environment": "DEVELOPMENT",
  "approvalPolicy": "AUTO"
}
```

> `environment`: `DEVELOPMENT` | `STAGING` | `PRODUCTION`
> `approvalPolicy`: `AUTO` (자동 승인) | `MANUAL` (수동 승인)

- **Response (성공)**:

```json
{
  "success": true,
  "message": "워크스페이스가 생성되었습니다.",
  "data": {
    "workspaceId": 4,
    "name": "프론트엔드팀",
    "description": "프론트 서비스 DB 관리",
    "environment": "DEVELOPMENT",
    "approvalPolicy": "AUTO",
    "projectCount": 0,
    "memberCount": 1,
    "createdAt": "2026-02-22T12:00:00Z"
  }
}
```

- **Error Codes**:
  1. `400 MISSING_FIELD` — 필수 필드(`name`, `environment`) 누락
  2. `409 DUPLICATE_NAME` — 동일 이름의 워크스페이스 이미 존재

---

### 워크스페이스 수정

- **URL**: `/api/workspaces/{workspaceId}`
- **Method**: `PUT`
- **Description**: 워크스페이스 정보 수정. 운영자(OWNER)만 가능
- **Auth**: 필요
- **Path Parameters**: `workspaceId` (integer)
- **Request Body**:

```json
{
  "name": "백엔드팀 V2",
  "description": "업데이트된 설명",
  "environment": "STAGING",
  "approvalPolicy": "MANUAL"
}
```

- **Response (성공)**:

```json
{
  "success": true,
  "message": "워크스페이스가 수정되었습니다.",
  "data": {
    "workspaceId": 1,
    "name": "백엔드팀 V2",
    "description": "업데이트된 설명",
    "environment": "STAGING",
    "approvalPolicy": "MANUAL",
    "updatedAt": "2026-02-22T13:00:00Z"
  }
}
```

- **Error Codes**:
  1. `403 FORBIDDEN` — 운영자 권한 없음
  2. `404 WORKSPACE_NOT_FOUND` — 워크스페이스 없음

---

### 워크스페이스 멤버 목록 조회

- **URL**: `/api/workspaces/{workspaceId}/members`
- **Method**: `GET`
- **Description**: 해당 워크스페이스에 속한 멤버 목록 조회
- **Auth**: 필요
- **Path Parameters**: `workspaceId` (integer)

- **Response (성공)**:

```json
{
  "success": true,
  "data": [
    {
      "userId": "550e8400-e29b-41d4-a716-446655440000",
      "email": "admin@dtms.io",
      "name": "홍길동",
      "role": "OWNER",
      "joinedAt": "2025-01-15T09:00:00Z"
    },
    {
      "userId": "660f9500-f30c-52e5-b827-557766551111",
      "email": "dev@dtms.io",
      "name": "김개발",
      "role": "MEMBER",
      "joinedAt": "2025-03-01T10:00:00Z"
    }
  ]
}
```

- **Error Codes**:
  1. `403 FORBIDDEN` — 해당 워크스페이스 멤버가 아님
  2. `404 WORKSPACE_NOT_FOUND` — 워크스페이스 없음

---

### 워크스페이스 멤버 초대

- **URL**: `/api/workspaces/{workspaceId}/members`
- **Method**: `POST`
- **Description**: 이메일로 멤버 초대. 운영자(OWNER)만 가능
- **Auth**: 필요
- **Path Parameters**: `workspaceId` (integer)
- **Request Body**:

```json
{
  "email": "newmember@dtms.io",
  "role": "MEMBER"
}
```

> `role`: `OWNER` | `MEMBER`

- **Response (성공)**:

```json
{
  "success": true,
  "message": "멤버가 초대되었습니다.",
  "data": {
    "userId": "770g0600-g41d-63f6-c938-668877662222",
    "email": "newmember@dtms.io",
    "role": "MEMBER"
  }
}
```

- **Error Codes**:
  1. `403 FORBIDDEN` — 운영자 권한 없음
  2. `404 USER_NOT_FOUND` — 해당 이메일 계정 없음
  3. `409 ALREADY_MEMBER` — 이미 워크스페이스 멤버

---

## 도메인: Project (프로젝트)

### 프로젝트 목록 조회

- **URL**: `/api/projects`
- **Method**: `GET`
- **Description**: 접근 가능한 프로젝트 목록 조회. `workspaceId` 쿼리로 필터링 가능
- **Auth**: 필요
- **Query Parameters**: `workspaceId` (integer, optional)

- **Response (성공)**:

```json
{
  "success": true,
  "data": [
    {
      "id": 1,
      "name": "User Service DB",
      "description": "사용자 서비스 데이터베이스",
      "dbConnection": {
        "dbType": "MYSQL",
        "host": "db.example.com",
        "port": 3306,
        "databaseName": "user_service",
        "username": "dtms_user",
        "password": "****"
      },
      "erdJson": null,
      "createdAt": "2025-06-01T09:00:00Z",
      "updatedAt": "2026-01-10T15:30:00Z"
    }
  ]
}
```

- **Error Codes**:
  1. `401 UNAUTHORIZED` — 인증 토큰 없음 또는 만료

---

### 프로젝트 단건 조회

- **URL**: `/api/projects/{id}`
- **Method**: `GET`
- **Description**: 프로젝트 ID로 상세 정보 및 ERD 모델 조회
- **Auth**: 필요
- **Path Parameters**: `id` (integer)

- **Response (성공)**:

```json
{
  "success": true,
  "data": {
    "id": 1,
    "name": "User Service DB",
    "description": "사용자 서비스 데이터베이스",
    "dbConnection": {
      "dbType": "MYSQL",
      "host": "db.example.com",
      "port": 3306,
      "databaseName": "user_service",
      "username": "dtms_user",
      "password": "****"
    },
    "erdJson": {
      "tables": [
        {
          "id": "tbl-001",
          "name": "users",
          "columns": [
            {
              "id": "col-001",
              "name": "id",
              "type": "BIGINT",
              "length": null,
              "nullable": false,
              "primaryKey": true
            },
            {
              "id": "col-002",
              "name": "email",
              "type": "VARCHAR",
              "length": 255,
              "nullable": false,
              "primaryKey": false
            }
          ],
          "x": 100,
          "y": 150
        }
      ],
      "relations": [
        {
          "id": "rel-001",
          "fromTableId": "tbl-001",
          "toTableId": "tbl-002"
        }
      ]
    },
    "createdAt": "2025-06-01T09:00:00Z",
    "updatedAt": "2026-01-10T15:30:00Z"
  }
}
```

- **Error Codes**:
  1. `403 FORBIDDEN` — 프로젝트 접근 권한 없음
  2. `404 PROJECT_NOT_FOUND` — 프로젝트 없음

---

### 프로젝트 생성

- **URL**: `/api/projects`
- **Method**: `POST`
- **Description**: 새 프로젝트 생성 (워크스페이스에 귀속)
- **Auth**: 필요
- **Request Body**:

```json
{
  "name": "Order Service DB",
  "description": "주문 서비스 데이터베이스",
  "workspaceId": 1,
  "dbConnection": {
    "dbType": "POSTGRES",
    "host": "db.example.com",
    "port": 5432,
    "databaseName": "order_service",
    "username": "dtms_user",
    "password": "SecurePass123!"
  }
}
```

- **Response (성공)**:

```json
{
  "success": true,
  "message": "프로젝트가 생성되었습니다.",
  "data": {
    "id": 5,
    "name": "Order Service DB",
    "description": "주문 서비스 데이터베이스",
    "dbConnection": {
      "dbType": "POSTGRES",
      "host": "db.example.com",
      "port": 5432,
      "databaseName": "order_service",
      "username": "dtms_user",
      "password": "****"
    },
    "erdJson": null,
    "createdAt": "2026-02-22T12:00:00Z",
    "updatedAt": "2026-02-22T12:00:00Z"
  }
}
```

- **Error Codes**:
  1. `400 MISSING_FIELD` — 필수 필드 누락
  2. `403 FORBIDDEN` — 워크스페이스 멤버가 아님
  3. `404 WORKSPACE_NOT_FOUND` — 워크스페이스 없음

---

### DB 연결 테스트

- **URL**: `/api/projects/{id}/test-connection`
- **Method**: `POST`
- **Description**: 저장된 DB 연결 정보로 실제 연결 가능 여부 테스트
- **Auth**: 필요
- **Path Parameters**: `id` (integer)
- **Request Body**: 없음

- **Response (성공)**:

```json
{
  "success": true,
  "message": "DB 연결에 성공했습니다.",
  "data": {
    "connected": true,
    "latencyMs": 42
  }
}
```

- **Response (연결 실패)**:

```json
{
  "success": false,
  "message": "DB 연결에 실패했습니다.",
  "data": {
    "connected": false,
    "error": "Connection refused: db.example.com:5432"
  }
}
```

- **Error Codes**:
  1. `404 PROJECT_NOT_FOUND` — 프로젝트 없음
  2. `503 CONNECTION_FAILED` — DB 연결 불가

---

## 도메인: ERD / Schema (스키마)

### ERD 저장

- **URL**: `/api/projects/{projectId}/erd`
- **Method**: `PUT`
- **Description**: ERD 모델 저장. `applyToDb: true` 시 실제 DB에 DDL 반영
- **Auth**: 필요
- **Path Parameters**: `projectId` (integer)
- **Request Body**:

```json
{
  "erd": {
    "tables": [
      {
        "id": "tbl-001",
        "name": "users",
        "columns": [
          {
            "id": "col-001",
            "name": "id",
            "type": "BIGINT",
            "length": null,
            "nullable": false,
            "primaryKey": true
          },
          {
            "id": "col-002",
            "name": "email",
            "type": "VARCHAR",
            "length": 255,
            "nullable": false,
            "primaryKey": false
          }
        ],
        "x": 100,
        "y": 150
      }
    ],
    "relations": []
  },
  "applyToDb": false
}
```

- **Response (성공)**:

```json
{
  "success": true,
  "message": "ERD가 저장되었습니다.",
  "data": {
    "projectId": 1,
    "updatedAt": "2026-02-22T13:00:00Z",
    "appliedToDb": false
  }
}
```

- **Error Codes**:
  1. `400 INVALID_ERD` — ERD 구조 유효성 오류
  2. `403 FORBIDDEN` — 프로젝트 접근 권한 없음
  3. `404 PROJECT_NOT_FOUND` — 프로젝트 없음
  4. `500 DB_APPLY_FAILED` — `applyToDb: true` 이나 DB 반영 실패

---

### DDL 미리보기

- **URL**: `/api/projects/{projectId}/ddl/preview`
- **Method**: `POST`
- **Description**: 전달된 ERD 모델 기준으로 DDL(CREATE TABLE) 스크립트 생성. 저장하지 않음
- **Auth**: 필요
- **Path Parameters**: `projectId` (integer)
- **Request Body**:

```json
{
  "erd": {
    "tables": [
      {
        "id": "tbl-001",
        "name": "users",
        "columns": [
          {
            "id": "col-001",
            "name": "id",
            "type": "BIGINT",
            "length": null,
            "nullable": false,
            "primaryKey": true
          },
          {
            "id": "col-002",
            "name": "email",
            "type": "VARCHAR",
            "length": 255,
            "nullable": false,
            "primaryKey": false
          }
        ],
        "x": 100,
        "y": 150
      }
    ],
    "relations": []
  }
}
```

- **Response (성공)**:

```json
{
  "success": true,
  "data": {
    "ddl": "CREATE TABLE `users` (\n  `id` BIGINT NOT NULL,\n  `email` VARCHAR(255) NOT NULL,\n  PRIMARY KEY (`id`)\n) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;"
  }
}
```

- **Error Codes**:
  1. `400 INVALID_ERD` — ERD 구조 유효성 오류
  2. `404 PROJECT_NOT_FOUND` — 프로젝트 없음

---

## 도메인: Migration (마이그레이션)

### Migration 생성

- **URL**: `/api/projects/{projectId}/migrations`
- **Method**: `POST`
- **Description**: 현재 ERD와 실제 DB 구조의 diff를 계산하여 Migration 스크립트 생성
- **Auth**: 필요
- **Path Parameters**: `projectId` (integer)
- **Request Body**:

```json
{
  "description": "users 테이블에 phone_number 컬럼 추가"
}
```

- **Response (성공)**:

```json
{
  "success": true,
  "message": "Migration이 생성되었습니다.",
  "data": {
    "migrationId": 12,
    "projectId": 1,
    "description": "users 테이블에 phone_number 컬럼 추가",
    "status": "PENDING",
    "riskLevel": "LOW",
    "riskDetails": [],
    "script": "ALTER TABLE `users` ADD COLUMN `phone_number` VARCHAR(20) NULL;",
    "createdAt": "2026-02-22T14:00:00Z"
  }
}
```

> `status`: `PENDING` | `APPROVED` | `REJECTED` | `APPLIED`
> `riskLevel`: `LOW` | `MEDIUM` | `HIGH`
> `riskDetails`: 데이터 손실 가능 항목 목록 (컬럼 삭제, 타입 변경 등)

- **Error Codes**:
  1. `400 NO_DIFF` — ERD와 실제 DB 구조가 동일하여 변경 사항 없음
  2. `403 FORBIDDEN` — 프로젝트 접근 권한 없음
  3. `404 PROJECT_NOT_FOUND` — 프로젝트 없음
  4. `503 DB_CONNECT_FAILED` — DB 연결 불가

---

### Migration 목록 조회

- **URL**: `/api/projects/{projectId}/migrations`
- **Method**: `GET`
- **Description**: 프로젝트의 Migration 이력 목록 조회
- **Auth**: 필요
- **Path Parameters**: `projectId` (integer)
- **Query Parameters**: `status` (string, optional) — `PENDING` | `APPROVED` | `APPLIED`

- **Response (성공)**:

```json
{
  "success": true,
  "data": [
    {
      "migrationId": 12,
      "description": "users 테이블에 phone_number 컬럼 추가",
      "status": "APPLIED",
      "riskLevel": "LOW",
      "script": "ALTER TABLE `users` ADD COLUMN `phone_number` VARCHAR(20) NULL;",
      "appliedAt": "2026-02-22T15:00:00Z",
      "createdAt": "2026-02-22T14:00:00Z"
    },
    {
      "migrationId": 11,
      "description": "orders 테이블 신규 생성",
      "status": "APPLIED",
      "riskLevel": "LOW",
      "script": "CREATE TABLE `orders` (...);",
      "appliedAt": "2026-01-10T09:00:00Z",
      "createdAt": "2026-01-09T18:00:00Z"
    }
  ]
}
```

- **Error Codes**:
  1. `404 PROJECT_NOT_FOUND` — 프로젝트 없음

---

### Migration 승인

- **URL**: `/api/projects/{projectId}/migrations/{migrationId}/approve`
- **Method**: `POST`
- **Description**: PENDING 상태의 Migration 승인. Workspace 승인 정책이 MANUAL일 때 필요
- **Auth**: 필요 (OWNER 권한)
- **Path Parameters**: `projectId`, `migrationId` (integer)
- **Request Body**: 없음

- **Response (성공)**:

```json
{
  "success": true,
  "message": "Migration이 승인되었습니다.",
  "data": {
    "migrationId": 12,
    "status": "APPROVED"
  }
}
```

- **Error Codes**:
  1. `400 INVALID_STATUS` — PENDING 상태가 아님
  2. `403 FORBIDDEN` — OWNER 권한 없음
  3. `404 MIGRATION_NOT_FOUND` — Migration 없음

---

### Migration 적용

- **URL**: `/api/projects/{projectId}/migrations/{migrationId}/apply`
- **Method**: `POST`
- **Description**: APPROVED 상태의 Migration을 실제 DB에 실행
- **Auth**: 필요
- **Path Parameters**: `projectId`, `migrationId` (integer)
- **Request Body**: 없음

- **Response (성공)**:

```json
{
  "success": true,
  "message": "Migration이 DB에 적용되었습니다.",
  "data": {
    "migrationId": 12,
    "status": "APPLIED",
    "appliedAt": "2026-02-22T15:00:00Z"
  }
}
```

- **Error Codes**:
  1. `400 INVALID_STATUS` — APPROVED 상태가 아님
  2. `403 FORBIDDEN` — 프로젝트 접근 권한 없음
  3. `404 MIGRATION_NOT_FOUND` — Migration 없음
  4. `500 APPLY_FAILED` — DB 실행 중 오류 발생 (롤백됨)

---

## 도메인: Docs (문서)

### 문서 목록 조회

- **URL**: `/api/workspaces/{workspaceId}/docs`
- **Method**: `GET`
- **Description**: 워크스페이스의 문서 목록 조회. 태그 필터 및 키워드 검색 지원
- **Auth**: 필요
- **Path Parameters**: `workspaceId` (integer)
- **Query Parameters**:
  - `tag` (string, optional) — `getting-started` | `migration` | `guideline` | `security`
  - `q` (string, optional) — 제목/내용 키워드 검색

- **Response (성공)**:

```json
{
  "success": true,
  "data": [
    {
      "docId": 1,
      "workspaceId": 1,
      "title": "Migration 작성 가이드",
      "description": "안전한 Migration 스크립트 작성 방법",
      "tag": "migration",
      "readTimeMinutes": 5,
      "isNew": false,
      "createdAt": "2025-10-01T09:00:00Z",
      "updatedAt": "2026-01-15T11:00:00Z"
    }
  ]
}
```

- **Error Codes**:
  1. `403 FORBIDDEN` — 워크스페이스 멤버가 아님
  2. `404 WORKSPACE_NOT_FOUND` — 워크스페이스 없음

---

### 문서 생성

- **URL**: `/api/workspaces/{workspaceId}/docs`
- **Method**: `POST`
- **Description**: 워크스페이스에 새 문서 생성
- **Auth**: 필요
- **Path Parameters**: `workspaceId` (integer)
- **Request Body**:

```json
{
  "title": "DB 네이밍 컨벤션",
  "description": "테이블 및 컬럼 네이밍 규칙 정리",
  "tag": "guideline",
  "content": "# DB 네이밍 컨벤션\n\n## 테이블명\n- snake_case 사용..."
}
```

- **Response (성공)**:

```json
{
  "success": true,
  "message": "문서가 생성되었습니다.",
  "data": {
    "docId": 5,
    "workspaceId": 1,
    "title": "DB 네이밍 컨벤션",
    "tag": "guideline",
    "createdAt": "2026-02-22T12:00:00Z"
  }
}
```

- **Error Codes**:
  1. `400 MISSING_FIELD` — 필수 필드 누락
  2. `403 FORBIDDEN` — 워크스페이스 멤버가 아님

---

### 문서 수정

- **URL**: `/api/workspaces/{workspaceId}/docs/{docId}`
- **Method**: `PUT`
- **Description**: 기존 문서 내용 수정
- **Auth**: 필요
- **Path Parameters**: `workspaceId`, `docId` (integer)
- **Request Body**:

```json
{
  "title": "DB 네이밍 컨벤션 (개정판)",
  "description": "업데이트된 네이밍 규칙",
  "tag": "guideline",
  "content": "# DB 네이밍 컨벤션 (개정판)\n..."
}
```

- **Response (성공)**:

```json
{
  "success": true,
  "message": "문서가 수정되었습니다.",
  "data": {
    "docId": 5,
    "title": "DB 네이밍 컨벤션 (개정판)",
    "updatedAt": "2026-02-22T14:00:00Z"
  }
}
```

- **Error Codes**:
  1. `403 FORBIDDEN` — 수정 권한 없음
  2. `404 DOC_NOT_FOUND` — 문서 없음

---

### 문서 삭제

- **URL**: `/api/workspaces/{workspaceId}/docs/{docId}`
- **Method**: `DELETE`
- **Description**: 문서 삭제. 운영자(OWNER) 또는 문서 작성자만 가능
- **Auth**: 필요
- **Path Parameters**: `workspaceId`, `docId` (integer)
- **Request Body**: 없음

- **Response (성공)**:

```json
{
  "success": true,
  "message": "문서가 삭제되었습니다."
}
```

- **Error Codes**:
  1. `403 FORBIDDEN` — 삭제 권한 없음
  2. `404 DOC_NOT_FOUND` — 문서 없음

---

## 공통 에러 응답 형식

모든 API는 오류 발생 시 아래 형식으로 응답한다.

```json
{
  "success": false,
  "message": "에러 메시지",
  "errorCode": "ERROR_CODE_CONSTANT"
}
```

| HTTP Status | 의미 |
|-------------|------|
| `400` | 잘못된 요청 (필드 누락, 유효성 오류) |
| `401` | 인증 필요 또는 토큰 만료 |
| `403` | 권한 없음 |
| `404` | 리소스 없음 |
| `409` | 충돌 (중복 등) |
| `500` | 서버 내부 오류 |
| `503` | 외부 서비스(DB 등) 연결 불가 |
