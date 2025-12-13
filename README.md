# DTMS (Database Total Management System)

DTMS는 서비스별로 분산된 **DB 스키마, 연결 정보, ERD를 한 곳에서 관리**하기 위한  
개인/팀 단위 데이터 스키마 관리 플랫폼입니다.

---

## 기능

### 1. 워크스페이스 관리
- 개인 또는 팀 단위 워크스페이스 생성
- 워크스페이스별 프로젝트 분리 관리
- 워크스페이스 단위 권한 및 작업 범위 구분
<img width="1674" height="910" alt="image" src="https://github.com/user-attachments/assets/d7c99af5-9442-49ba-87c1-a045fef2fcfc" />


### 2. 프로젝트 단위 DB 관리
- 워크스페이스 내 프로젝트 생성 및 목록 조회
- 프로젝트 설명 및 메타 정보 관리
- 여러 서비스의 DB 구조를 프로젝트 단위로 분리 관리
<img width="1658" height="895" alt="image" src="https://github.com/user-attachments/assets/05fb617f-d47c-44bc-82b3-9985b93b98ef" />



### 3. DB 연결 정보 관리
- DB 타입, Host, Port, Database Name 등 연결 정보 관리
- 프로젝트 상세 화면에서 연결 정보 직관적 확인

<img width="1870" height="377" alt="image" src="https://github.com/user-attachments/assets/17255dfa-5ac5-4e63-9d29-d9ac909183f5" />


### 4. ERD 시각화 및 편집
- 프로젝트 상세 페이지에서 ERD Canvas 제공
- ERD 구조를 시각적으로 확인하고 수정 가능
- DB 구조를 문서가 아닌 **구조 중심으로 관리**

<img width="1534" height="838" alt="image" src="https://github.com/user-attachments/assets/d6bc2383-92ce-4ee2-aedc-9611f9f64ccd" />


### 5. 문서 관리
- 프로젝트별 문서 작성 및 관리
- DB 설계 의도, 정책, 규칙 등을 문서로 정리
- ERD 및 DB 구조 변경 이력과 함께 맥락 관리
<img width="1640" height="923" alt="image" src="https://github.com/user-attachments/assets/84b2d049-c334-4ad0-bc40-5bf69696046a" />


### 6. 마이그레이션 툴(예정)
- erd를 기반으로한 ddl 생성 기능 제공
- erd, db연결 정보를 기반으로 한 마이그레이션 생성 기능 제공 
---

## 기술 스택

### Frontend
- Vue 3
- TypeScript
- Vue Router
- Composition API

### Backend (연동 기준)
- Spring Boot
- REST API

### 기타
- ERD Canvas (Custom Component)
- 환경 변수 기반 설정 (`.env.local`)
