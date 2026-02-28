<!-- src/views/ProjectListView.vue -->
<template>
  <div class="page">
    <AppHeader />

    <main class="page-main">
      <!-- 페이지 헤더 -->
      <div class="page-header">
        <h1 class="page-title">All projects</h1>
        <button class="btn-new" @click="showCreateModal = true">
          <span class="btn-icon">+</span> New project
        </button>
      </div>

      <!-- 필터 바 -->
      <div class="filter-bar">
        <div class="search-wrap">
          <svg class="search-icon" viewBox="0 0 20 20" fill="none">
            <circle cx="8.5" cy="8.5" r="5.5" stroke="#6b7280" stroke-width="1.5" />
            <path d="M13 13l3.5 3.5" stroke="#6b7280" stroke-width="1.5" stroke-linecap="round" />
          </svg>
          <input
            v-model="searchQuery"
            class="search-input"
            type="text"
            placeholder="Search projects..."
          />
        </div>
        <select class="sort-select" v-model="sortOption">
          <option value="recent">Recently updated</option>
          <option value="name">Name (A-Z)</option>
        </select>
      </div>

      <!-- 로딩 -->
      <div v-if="isLoading" class="loading-wrap">
        <div class="spinner" />
        <p class="loading-text">Loading projects...</p>
      </div>

      <!-- 그리드 -->
      <div v-else class="project-grid">
        <!-- 프로젝트 카드 -->
        <article
          v-for="p in filteredProjects"
          :key="p.id"
          class="project-card"
          @click="goDetail(p.id)"
        >
          <div class="card-header">
            <span class="status-dot" />
            <span
              class="db-tag"
              :class="p.dbConnection.dbType === 'MYSQL' ? 'db-mysql' : 'db-pg'"
            >{{ p.dbConnection.dbType }}</span>
          </div>

          <div class="card-body">
            <div
              class="card-avatar"
              :class="p.dbConnection.dbType === 'MYSQL' ? 'avatar-mysql' : 'avatar-pg'"
            >
              {{ p.name.charAt(0).toUpperCase() }}
            </div>
            <h2 class="card-name">{{ p.name }}</h2>
            <p class="card-db">{{ p.dbConnection.databaseName }}</p>
            <p class="card-desc">{{ p.description || "No description" }}</p>
          </div>

          <div class="card-footer">
            <span class="footer-host">{{ p.dbConnection.host }}:{{ p.dbConnection.port }}</span>
            <span class="footer-date">Updated {{ formatDate(p.updatedAt) }}</span>
          </div>
        </article>

        <!-- 새 프로젝트 카드 (dashed) -->
        <button class="card-new" @click="showCreateModal = true">
          <span class="card-new-icon">+</span>
          <span class="card-new-label">New project</span>
        </button>
      </div>

      <!-- 빈 상태 -->
      <div v-if="!isLoading && filteredProjects.length === 0" class="empty-state">
        <div class="empty-icon">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
            <rect x="2" y="3" width="20" height="14" rx="2" />
            <path d="M8 21h8M12 17v4" />
          </svg>
        </div>
        <p class="empty-title">
          {{ searchQuery ? "No projects match your search" : "No projects yet" }}
        </p>
        <p class="empty-sub">
          {{
            searchQuery
              ? "Try a different keyword"
              : "Create your first project to get started"
          }}
        </p>
        <button v-if="!searchQuery" class="btn-new" @click="showCreateModal = true">
          <span class="btn-icon">+</span> New project
        </button>
      </div>
    </main>

    <ProjectFormModal
      v-if="showCreateModal"
      @close="showCreateModal = false"
      @created="onCreated"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, computed } from "vue";
import { useRouter } from "vue-router";
import { type Project } from "../api/dtmsApi";
import ProjectFormModal from "../components/ProjectFormModal.vue";
import AppHeader from "../components/AppHeader.vue";

const router = useRouter();

const projects = ref<Project[]>([]);
const showCreateModal = ref(false);
const isLoading = ref(true);
const sortOption = ref<"recent" | "name">("recent");
const searchQuery = ref("");

/** 검색 + 정렬 통합 computed */
const filteredProjects = computed(() => {
  let list = [...projects.value];

  const q = searchQuery.value.trim().toLowerCase();
  if (q) {
    list = list.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        (p.description ?? "").toLowerCase().includes(q) ||
        p.dbConnection.databaseName.toLowerCase().includes(q),
    );
  }

  if (sortOption.value === "name") {
    list.sort((a, b) => a.name.localeCompare(b.name));
  } else {
    list.sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());
  }

  return list;
});

const loadProjects = async () => {
  try {
    isLoading.value = true;

    // TODO: 실제 API 연동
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
          password: "",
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
          password: "",
        },
        erdJson: null,
        createdAt: "2025-11-28",
        updatedAt: "2025-11-28",
      },
    ];
  } finally {
    isLoading.value = false;
  }
};

const goDetail = (id: number) => {
  router.push({ name: "projectDetail", params: { id } });
};

const onCreated = async () => {
  showCreateModal.value = false;
  await loadProjects();
};

/** "2025-11-30" → "Nov 30, 2025" */
const formatDate = (value: string) => {
  if (!value) return "-";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return value;
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
};

onMounted(loadProjects);
</script>

<style scoped>
/* ── 기본 ───────────────────────────────────────────────── */
.page {
  min-height: 100vh;
  background: radial-gradient(circle at top, #e0ebff 0, #f5f7fb 38%, #f5f7fb 100%);
  color: #0f172a;
  font-family: "Pretendard", "Noto Sans KR", -apple-system, BlinkMacSystemFont,
    "Segoe UI", system-ui, sans-serif;
}

.page-main {
  max-width: 1200px;
  margin: 0 auto;
  padding: 32px 24px 60px;
}

/* ── 페이지 헤더 ────────────────────────────────────────── */
.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
}

.page-title {
  margin: 0;
  font-size: 1.5rem;
  font-weight: 600;
  letter-spacing: -0.03em;
  color: #0f172a;
}

/* ── 버튼 ───────────────────────────────────────────────── */
.btn-new {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  border: 1px solid #2563eb;
  border-radius: 999px;
  padding: 8px 18px;
  font-size: 0.84rem;
  font-weight: 600;
  background: #2563eb;
  color: #f9fafb;
  cursor: pointer;
  box-shadow: 0 8px 18px rgba(37, 99, 235, 0.3);
  transition: background 0.12s ease, box-shadow 0.12s ease, transform 0.06s ease;
}

.btn-new:hover {
  background: #1d4ed8;
  box-shadow: 0 10px 22px rgba(37, 99, 235, 0.4);
  transform: translateY(-1px);
}

.btn-new:active {
  transform: translateY(0);
}

.btn-icon {
  font-size: 1rem;
  line-height: 1;
}

/* ── 필터 바 ────────────────────────────────────────────── */
.filter-bar {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 28px;
}

.search-wrap {
  position: relative;
  flex: 1;
  max-width: 360px;
}

.search-icon {
  position: absolute;
  left: 10px;
  top: 50%;
  transform: translateY(-50%);
  width: 16px;
  height: 16px;
  pointer-events: none;
}

.search-input {
  width: 100%;
  padding: 8px 12px 8px 34px;
  border-radius: 6px;
  border: 1px solid #d1d5db;
  background: #ffffff;
  color: #0f172a;
  font-size: 0.84rem;
  outline: none;
  box-sizing: border-box;
  transition: border-color 0.12s ease;
}

.search-input::placeholder {
  color: #9ca3af;
}

.search-input:focus {
  border-color: #2563eb;
}

.sort-select {
  padding: 8px 12px;
  border-radius: 6px;
  border: 1px solid #d1d5db;
  background: #ffffff;
  color: #0f172a;
  font-size: 0.84rem;
  outline: none;
  cursor: pointer;
  transition: border-color 0.12s ease;
}

.sort-select:focus {
  border-color: #2563eb;
}

/* ── 로딩 ───────────────────────────────────────────────── */
.loading-wrap {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 14px;
  padding: 80px 0;
}

.spinner {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  border: 3px solid #e5e7eb;
  border-top-color: #2563eb;
  animation: spin 0.7s linear infinite;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

.loading-text {
  margin: 0;
  font-size: 0.86rem;
  color: #6b7280;
}

/* ── 그리드 ─────────────────────────────────────────────── */
.project-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 16px;
}

/* ── 프로젝트 카드 ──────────────────────────────────────── */
.project-card {
  background: #ffffff;
  border: 1px solid rgba(148, 163, 184, 0.24);
  border-radius: 10px;
  padding: 14px;
  cursor: pointer;
  display: flex;
  flex-direction: column;
  gap: 0;
  transition: border-color 0.12s ease, box-shadow 0.12s ease, transform 0.06s ease;
}

.project-card:hover {
  border-color: #c7d2fe;
  box-shadow: 0 10px 24px rgba(15, 23, 42, 0.08);
  transform: translateY(-2px);
}

.project-card:active {
  transform: translateY(0);
}

/* card-header */
.card-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 10px;
}

.status-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: #22c55e;
  box-shadow: 0 0 6px rgba(34, 197, 94, 0.5);
}

.db-tag {
  padding: 2px 8px;
  border-radius: 4px;
  font-size: 0.72rem;
  font-weight: 600;
  letter-spacing: 0.04em;
}

.db-mysql {
  background: rgba(245, 158, 11, 0.15);
  color: #f59e0b;
  border: 1px solid rgba(245, 158, 11, 0.3);
}

.db-pg {
  background: rgba(129, 140, 248, 0.15);
  color: #818cf8;
  border: 1px solid rgba(129, 140, 248, 0.3);
}

/* card-body */
.card-body {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 3px;
  margin-bottom: 12px;
}

.card-avatar {
  width: 32px;
  height: 32px;
  border-radius: 6px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 0.9rem;
  font-weight: 700;
  margin-bottom: 8px;
}

.avatar-mysql {
  background: rgba(245, 158, 11, 0.15);
  color: #f59e0b;
}

.avatar-pg {
  background: rgba(129, 140, 248, 0.15);
  color: #818cf8;
}

.card-name {
  margin: 0;
  font-size: 0.98rem;
  font-weight: 600;
  letter-spacing: -0.02em;
  color: #111827;
}

.card-db {
  margin: 0;
  font-size: 0.78rem;
  color: #2563eb;
  font-family: "Fira Code", "Cascadia Code", monospace;
}

.card-desc {
  margin: 0;
  font-size: 0.8rem;
  color: #6b7280;
  line-height: 1.5;
  margin-top: 4px;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

/* card-footer */
.card-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-top: 8px;
  border-top: 1px solid #f3f4f6;
  font-size: 0.74rem;
}

.footer-host {
  font-family: "Fira Code", "Cascadia Code", monospace;
  color: #9ca3af;
  max-width: 140px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.footer-date {
  color: #9ca3af;
}

/* ── 새 프로젝트 카드 (dashed) ──────────────────────────── */
.card-new {
  background: transparent;
  border: 2px dashed #d1d5db;
  border-radius: 10px;
  padding: 18px;
  cursor: pointer;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 10px;
  min-height: 140px;
  transition: border-color 0.12s ease, background 0.12s ease;
  color: #9ca3af;
}

.card-new:hover {
  border-color: #2563eb;
  background: rgba(37, 99, 235, 0.04);
  color: #2563eb;
}

.card-new-icon {
  font-size: 1.6rem;
  line-height: 1;
}

.card-new-label {
  font-size: 0.84rem;
  font-weight: 500;
}

/* ── 빈 상태 ────────────────────────────────────────────── */
.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
  padding: 80px 0 40px;
  text-align: center;
}

.empty-icon {
  width: 48px;
  height: 48px;
  color: #4b5563;
  margin-bottom: 4px;
}

.empty-icon svg {
  width: 100%;
  height: 100%;
}

.empty-title {
  margin: 0;
  font-size: 1rem;
  font-weight: 600;
  color: #111827;
}

.empty-sub {
  margin: 0;
  font-size: 0.84rem;
  color: #6b7280;
}

/* ── 반응형 ─────────────────────────────────────────────── */
@media (max-width: 1024px) {
  .project-grid {
    grid-template-columns: repeat(2, 1fr);
  }
}

@media (max-width: 640px) {
  .page-main {
    padding-inline: 16px;
  }

  .project-grid {
    grid-template-columns: 1fr;
  }

  .filter-bar {
    flex-direction: column;
    align-items: stretch;
  }

  .search-wrap {
    max-width: 100%;
  }
}
</style>
