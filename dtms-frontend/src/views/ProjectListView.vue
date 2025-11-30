<!-- src/views/ProjectListView.vue -->
<template>
  <div class="page">
    <!-- 상단 글로벌 헤더 -->
    <header class="app-header">
      <div class="app-header-inner">
        <div class="logo-area">
          <div class="logo-mark">DT</div>
          <div class="logo-text">
            <div class="logo-title">DTMS</div>
            <div class="logo-sub">Database Total Management System</div>
          </div>
        </div>

        <nav class="nav-links">
          <button class="nav-link is-active" type="button">프로젝트</button>
          <button class="nav-link" type="button">워크스페이스</button>
          <button class="nav-link" type="button">문서</button>
          <button class="nav-link" type="button">설정</button>
        </nav>

        <div class="header-meta">
          <button class="header-cta" type="button">
            워크스페이스 연결
          </button>
          <div class="user-circle">MH</div>
        </div>
      </div>
    </header>

    <!-- 메인 컨텐츠 -->
    <main class="page-main">
      <section class="page-hero">
        <div class="hero-left">
          <div class="hero-badge">PROJECTS</div>
          <h1 class="hero-title">팀 DB 프로젝트를 한 곳에서 관리하세요</h1>
          <p class="hero-subtitle">
            서비스별 스키마, 연결 정보, ERD를 통합 관리하는
            데이터 스키마 허브입니다.
          </p>
        </div>

        <div class="hero-right">
          <button class="primary-btn" @click="showCreateModal = true">
            새 프로젝트 생성
          </button>
        </div>
      </section>

      <section class="page-meta">
        <div class="meta-left">
          <span class="meta-label">전체 프로젝트</span>
          <span class="meta-value">{{ projects.length }}개</span>
        </div>
        <div class="meta-right">
          <select class="meta-select">
            <option value="recent">최근 수정순</option>
            <option value="name">이름순</option>
          </select>
        </div>
      </section>

      <section class="project-section">
        <!-- 프로젝트 리스트 -->
        <div v-if="projects.length" class="project-list">
          <article
            v-for="p in projects"
            :key="p.id"
            class="project-row"
            @click="goDetail(p.id)"
          >
            <div class="row-main">
              <div class="row-title-line">
                <h2 class="row-title">{{ p.name }}</h2>
                <span class="pill pill-id">#{{ p.id }}</span>
              </div>
              <p class="row-desc">
                {{ p.description || "프로젝트 설명이 없습니다." }}
              </p>

              <div class="row-tags">
                <span class="tag-chip">{{ p.dbConnection.dbType }}</span>
                <span class="tag-chip subtle">
                  {{ p.dbConnection.host }}:{{ p.dbConnection.port }}
                </span>
                <span class="tag-chip subtle db-name">
                  {{ p.dbConnection.databaseName }}
                </span>
              </div>
            </div>

            <div class="row-meta">
              <div class="meta-block">
                <span class="meta-label">최근 수정</span>
                <span class="meta-value">{{ p.updatedAt }}</span>
              </div>
              <div class="meta-block">
                <span class="meta-label">생성일</span>
                <span class="meta-value">{{ p.createdAt }}</span>
              </div>
            </div>
          </article>
        </div>

        <!-- 빈 상태 -->
        <div v-else class="empty-state">
          <h3>등록된 DB 프로젝트가 없습니다.</h3>
          <p>
            마이크로서비스, 사내 시스템, 분석 DB까지
            각 도메인별 스키마를 프로젝트로 분리해 관리해 보세요.
          </p>
          <button class="primary-btn" @click="showCreateModal = true">
            첫 프로젝트 생성하기
          </button>
        </div>
      </section>
    </main>

    <ProjectFormModal
      v-if="showCreateModal"
      @close="showCreateModal = false"
      @created="onCreated"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from "vue";
import { useRouter } from "vue-router";
import { type Project } from "../api/dtmsApi";
import ProjectFormModal from "../components/ProjectFormModal.vue";

const router = useRouter();
const projects = ref<Project[]>([]);
const showCreateModal = ref(false);

const loadProjects = async () => {
  projects.value = [
    {
      id: 1,
      name: "User Service",
      description: "유저 인증 및 프로필 관리 도메인",
      dbConnection: {
        dbType: "MYSQL",
        host: "localhost",
        port: 3306,
        databaseName: "user_db",
        username: "root",
        password: "",
      },
      erdJson: null,
      createdAt: "2025-11-30",
      updatedAt: "2025-11-30",
    },
    {
      id: 2,
      name: "Order Service",
      description: "주문/결제 트랜잭션 관리 DB",
      dbConnection: {
        dbType: "POSTGRES",
        host: "prod-db.example.com",
        port: 5432,
        databaseName: "order",
        username: "admin",
      },
      erdJson: null,
      createdAt: "2025-11-29",
      updatedAt: "2025-11-29",
    },
    {
      id: 3,
      name: "Inventory Service",
      description: "상품 재고 관리 시스템",
      dbConnection: {
        dbType: "MYSQL",
        host: "192.168.0.10",
        port: 3306,
        databaseName: "inventory",
        username: "svc",
      },
      erdJson: null,
      createdAt: "2025-11-28",
      updatedAt: "2025-11-28",
    },
  ];
};

const goDetail = (id: number) => {
  router.push({ name: "projectDetail", params: { id } });
};

const onCreated = async () => {
  showCreateModal.value = false;
  await loadProjects();
};

onMounted(loadProjects);
</script>

<style scoped>
.page {
  min-height: 100vh;
  background: radial-gradient(circle at top, #e5edff 0, #f9fafb 45%, #f9fafb 100%);
  color: #0f172a;
  font-family: "Pretendard", "Noto Sans KR", -apple-system, BlinkMacSystemFont,
    "Segoe UI", system-ui, sans-serif;
}

/* 상단 헤더 */
.app-header {
  border-bottom: 1px solid rgba(148, 163, 184, 0.35);
  backdrop-filter: blur(10px);
  background: rgba(248, 250, 252, 0.9);
}

.app-header-inner {
  max-width: 1120px;
  margin: 0 auto;
  padding: 10px 24px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 24px;
}

.logo-area {
  display: flex;
  align-items: center;
  gap: 10px;
}

.logo-mark {
  width: 28px;
  height: 28px;
  border-radius: 8px;
  background: linear-gradient(135deg, #111827, #1f2937);
  color: #e5e7eb;
  font-size: 0.8rem;
  font-weight: 700;
  display: flex;
  align-items: center;
  justify-content: center;
}

.logo-text {
  display: flex;
  flex-direction: column;
  gap: 1px;
}

.logo-title {
  font-size: 0.9rem;
  font-weight: 700;
  letter-spacing: -0.03em;
}

.logo-sub {
  font-size: 0.72rem;
  color: #9ca3af;
}

.nav-links {
  display: flex;
  align-items: center;
  gap: 8px;
  flex: 1;
}

.nav-link {
  border: none;
  background: transparent;
  padding: 6px 10px;
  font-size: 0.8rem;
  color: #6b7280;
  cursor: pointer;
  border-radius: 999px;
}

.nav-link.is-active {
  background: #e5edff;
  color: #1d4ed8;
  font-weight: 600;
}

.header-meta {
  display: flex;
  align-items: center;
  gap: 10px;
}

.header-cta {
  border-radius: 999px;
  border: 1px solid #d1d5db;
  padding: 6px 12px;
  font-size: 0.78rem;
  background: #ffffff;
  cursor: pointer;
  color: #111827;
}

.header-cta:hover {
  background: #f3f4f6;
}

.user-circle {
  width: 28px;
  height: 28px;
  border-radius: 999px;
  background: #111827;
  color: #e5e7eb;
  font-size: 0.76rem;
  display: flex;
  align-items: center;
  justify-content: center;
}

/* 메인 */
.page-main {
  max-width: 1120px;
  margin: 0 auto;
  padding: 24px 24px 40px;
}

/* 히어로 */
.page-hero {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 24px;
  margin-bottom: 18px;
}

.hero-left {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.hero-badge {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 3px 10px;
  font-size: 0.72rem;
  border-radius: 999px;
  background: #eef2ff;
  color: #4338ca;
  font-weight: 600;
  letter-spacing: 0.08em;
}

.hero-title {
  font-size: 1.5rem;
  margin: 0;
  letter-spacing: -0.03em;
}

.hero-subtitle {
  margin: 0;
  font-size: 0.86rem;
  color: #6b7280;
  max-width: 460px;
  line-height: 1.6;
}

.hero-right {
  display: flex;
  align-items: center;
}

.primary-btn {
  border-radius: 999px;
  border: 1px solid #1d4ed8;
  padding: 8px 18px;
  font-size: 0.84rem;
  font-weight: 600;
  background: #1d4ed8;
  color: #f9fafb;
  cursor: pointer;
  box-shadow: 0 8px 15px rgba(37, 99, 235, 0.25);
}

.primary-btn:hover {
  background: #1e40af;
}

/* 메타 영역 */
.page-meta {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
  font-size: 0.8rem;
  color: #6b7280;
}

.meta-left {
  display: flex;
  align-items: center;
  gap: 6px;
}

.meta-label {
  color: #9ca3af;
}

.meta-value {
  font-weight: 600;
  color: #4b5563;
}

.meta-right {
  display: flex;
  align-items: center;
}

.meta-select {
  border-radius: 999px;
  border: 1px solid #d1d5db;
  padding: 4px 10px;
  font-size: 0.78rem;
  background: #ffffff;
}

/* 프로젝트 섹션 */
.project-section {
  margin-top: 4px;
}

.project-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

/* 각 프로젝트 카드 */
.project-row {
  padding: 12px 14px;
  border-radius: 12px;
  border: 1px solid #e5e7eb;
  background: #ffffff;
  display: flex;
  justify-content: space-between;
  gap: 18px;
  cursor: pointer;
  transition: border-color 0.12s ease, background 0.12s ease,
    box-shadow 0.12s ease, transform 0.06s ease;
}

.project-row:hover {
  border-color: #c7d2fe;
  background: #f9fafb;
  box-shadow: 0 8px 18px rgba(15, 23, 42, 0.06);
  transform: translateY(-1px);
}

.row-main {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.row-title-line {
  display: flex;
  align-items: center;
  gap: 8px;
}

.row-title {
  margin: 0;
  font-size: 0.95rem;
  font-weight: 600;
  letter-spacing: -0.02em;
}

.row-desc {
  margin: 0;
  font-size: 0.8rem;
  color: #6b7280;
}

.row-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-top: 6px;
}

.tag-chip {
  padding: 2px 8px;
  border-radius: 999px;
  font-size: 0.72rem;
  background: #eef2ff;
  color: #4338ca;
  font-weight: 500;
}

.tag-chip.subtle {
  background: #f3f4f6;
  color: #4b5563;
}

.db-name {
  max-width: 140px;
  overflow: hidden;
  text-overflow: ellipsis;
}

/* 오른쪽 메타 */
.row-meta {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 6px;
  font-size: 0.75rem;
  color: #6b7280;
  min-width: 140px;
}

.meta-block {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
}

.meta-block .meta-label {
  font-size: 0.72rem;
  color: #9ca3af;
}

.meta-block .meta-value {
  font-size: 0.78rem;
  color: #4b5563;
}

/* pill */
.pill {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border-radius: 999px;
  padding: 2px 8px;
  font-size: 0.72rem;
  font-weight: 500;
}

.pill-id {
  background: #f3f4f6;
  color: #6b7280;
}

/* 빈 상태 */
.empty-state {
  text-align: center;
  padding: 60px 16px;
}

.empty-state h3 {
  font-size: 1.05rem;
  margin-bottom: 8px;
}

.empty-state p {
  font-size: 0.86rem;
  color: #6b7280;
  margin-bottom: 16px;
}

/* 반응형 */
@media (max-width: 768px) {
  .app-header-inner {
    padding-inline: 16px;
    gap: 12px;
  }

  .nav-links {
    display: none;
  }

  .page-main {
    padding-inline: 16px;
  }

  .page-hero {
    flex-direction: column;
    align-items: flex-start;
    gap: 12px;
  }

  .project-row {
    flex-direction: column;
    align-items: flex-start;
  }

  .row-meta {
    align-items: flex-start;
    flex-direction: row;
    gap: 16px;
  }
}
</style>
