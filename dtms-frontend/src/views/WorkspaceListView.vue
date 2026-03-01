<!-- src/views/WorkspaceListView.vue -->
<template>
  <div class="page">
    <AppHeader />

    <main class="page-main">
      <!-- 페이지 헤더 -->
      <div class="page-header">
        <h1 class="page-title">All workspaces</h1>
        <button class="btn-new" @click="showCreateModal = true">
          <span class="btn-icon">+</span> New workspace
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
            placeholder="Search workspaces..."
          />
        </div>
        <select class="sort-select" v-model="filterEnv">
          <option value="all">All environments</option>
          <option value="prod">Production</option>
          <option value="stage">Staging</option>
          <option value="dev">Development</option>
        </select>
      </div>

      <!-- 로딩 -->
      <div v-if="isLoading" class="loading-wrap">
        <div class="spinner" />
        <p class="loading-text">Loading workspaces...</p>
      </div>

      <!-- 그리드 -->
      <div v-else class="workspace-grid">
        <!-- 워크스페이스 카드 -->
        <article
          v-for="w in filteredWorkspaces"
          :key="w.id"
          class="ws-card"
        >
          <div class="card-header">
            <span class="status-dot" />
            <span class="env-tag" :data-env="w.env">{{ envLabel(w.env) }}</span>
          </div>

          <div class="card-body">
            <div class="card-avatar" :data-env="w.env">
              {{ w.name.charAt(0).toUpperCase() }}
            </div>
            <h2 class="card-name">{{ w.name }}</h2>
            <p class="card-db">{{ w.defaultDbType }}</p>
            <p class="card-desc">{{ w.description || "No description" }}</p>
          </div>

          <div class="card-footer">
            <span class="footer-stats">
              {{ w.projectCount }} projects · {{ w.memberCount }} members
            </span>
            <span class="footer-date">{{ formatDate(w.lastActivityAt) }}</span>
          </div>
        </article>

        <!-- 새 워크스페이스 카드 (dashed) -->
        <button class="card-new" @click="showCreateModal = true">
          <span class="card-new-icon">+</span>
          <span class="card-new-label">New workspace</span>
        </button>
      </div>

      <!-- 빈 상태 -->
      <div v-if="!isLoading && filteredWorkspaces.length === 0" class="empty-state">
        <div class="empty-icon">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
            <path d="M3 7a2 2 0 012-2h14a2 2 0 012 2v10a2 2 0 01-2 2H5a2 2 0 01-2-2V7z" />
            <path d="M3 7l9 6 9-6" />
          </svg>
        </div>
        <p class="empty-title">
          {{ searchQuery ? "No workspaces match your search" : "No workspaces yet" }}
        </p>
        <p class="empty-sub">
          {{ searchQuery ? "Try a different keyword" : "Create your first workspace to get started" }}
        </p>
        <button v-if="!searchQuery" class="btn-new" @click="showCreateModal = true">
          <span class="btn-icon">+</span> New workspace
        </button>
      </div>
    </main>

    <!-- 임시 모달 -->
    <div
      v-if="showCreateModal"
      class="modal-backdrop"
      @click.self="showCreateModal = false"
    >
      <div class="modal">
        <h3 class="modal-title">새 워크스페이스</h3>
        <p class="modal-desc">실제 생성 기능은 API 연동 시 구현됩니다.</p>
        <button class="btn-new" @click="showCreateModal = false">닫기</button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from "vue";
import AppHeader from "../components/AppHeader.vue";

type WorkspaceEnv = "prod" | "stage" | "dev";

interface Workspace {
  id: number;
  name: string;
  description?: string;
  env: WorkspaceEnv;
  projectCount: number;
  memberCount: number;
  defaultDbType: "MYSQL" | "POSTGRES" | "MSSQL" | "ORACLE";
  requireApproval: boolean;
  lastActivityAt: string;
}

const workspaces = ref<Workspace[]>([]);
const filterEnv = ref<"all" | WorkspaceEnv>("all");
const searchQuery = ref("");
const showCreateModal = ref(false);
const isLoading = ref(true);

const loadWorkspaces = () => {
  isLoading.value = true;

  // TODO: 실제 API 연동
  workspaces.value = [
    {
      id: 1,
      name: "Platform / 공통 인프라",
      description: "공통 계정/인증, 로그, 모니터링을 담당하는 플랫폼팀 워크스페이스",
      env: "prod",
      projectCount: 5,
      memberCount: 8,
      defaultDbType: "MYSQL",
      requireApproval: true,
      lastActivityAt: "2025-11-30",
    },
    {
      id: 2,
      name: "커머스 스쿼드",
      description: "상품, 주문, 결제 도메인 프로젝트가 묶인 워크스페이스",
      env: "stage",
      projectCount: 7,
      memberCount: 12,
      defaultDbType: "POSTGRES",
      requireApproval: true,
      lastActivityAt: "2025-11-29",
    },
    {
      id: 3,
      name: "데이터 분석 팀",
      description: "DWH, Mart, BI 도구 연동용 DB를 관리하는 분석 워크스페이스",
      env: "dev",
      projectCount: 3,
      memberCount: 4,
      defaultDbType: "POSTGRES",
      requireApproval: false,
      lastActivityAt: "2025-11-28",
    },
  ];

  isLoading.value = false;
};

const filteredWorkspaces = computed(() => {
  let list = filterEnv.value === "all"
    ? [...workspaces.value]
    : workspaces.value.filter((w) => w.env === filterEnv.value);

  const q = searchQuery.value.trim().toLowerCase();
  if (q) {
    list = list.filter(
      (w) =>
        w.name.toLowerCase().includes(q) ||
        (w.description ?? "").toLowerCase().includes(q),
    );
  }

  return list;
});

const envLabel = (env: WorkspaceEnv) => {
  switch (env) {
    case "prod":  return "Production";
    case "stage": return "Staging";
    case "dev":   return "Development";
  }
};

const formatDate = (value: string) => {
  if (!value) return "-";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return value;
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
};

onMounted(loadWorkspaces);
</script>

<style scoped>
/* ── 기본 ───────────────────────────────────────────────── */
.page {
  min-height: 100vh;
  background: #ffffff;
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
  gap: 5px;
  border: 1px solid #c7d2fe;
  border-radius: 6px;
  padding: 7px 14px;
  font-size: 0.82rem;
  font-weight: 500;
  background: #eff6ff;
  color: #2563eb;
  cursor: pointer;
  transition: background 0.12s ease, border-color 0.12s ease;
}

.btn-new:hover {
  background: #dbeafe;
  border-color: #93c5fd;
}

.btn-new:active {
  background: #bfdbfe;
}

.btn-icon {
  font-size: 0.9rem;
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
.workspace-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 16px;
}

/* ── 워크스페이스 카드 ──────────────────────────────────── */
.ws-card {
  background: #ffffff;
  border: 1px solid rgba(148, 163, 184, 0.24);
  border-radius: 10px;
  padding: 14px;
  cursor: pointer;
  display: flex;
  flex-direction: column;
  transition: border-color 0.12s ease, box-shadow 0.12s ease, transform 0.06s ease;
}

.ws-card:hover {
  border-color: #c7d2fe;
  box-shadow: 0 10px 24px rgba(15, 23, 42, 0.08);
  transform: translateY(-2px);
}

.ws-card:active {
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

.env-tag {
  padding: 2px 8px;
  border-radius: 4px;
  font-size: 0.72rem;
  font-weight: 600;
  letter-spacing: 0.02em;
}

.env-tag[data-env="prod"] {
  background: rgba(220, 38, 38, 0.08);
  color: #dc2626;
  border: 1px solid rgba(220, 38, 38, 0.2);
}

.env-tag[data-env="stage"] {
  background: rgba(217, 119, 6, 0.08);
  color: #d97706;
  border: 1px solid rgba(217, 119, 6, 0.2);
}

.env-tag[data-env="dev"] {
  background: rgba(22, 163, 74, 0.08);
  color: #16a34a;
  border: 1px solid rgba(22, 163, 74, 0.2);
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

.card-avatar[data-env="prod"] {
  background: rgba(220, 38, 38, 0.1);
  color: #dc2626;
}

.card-avatar[data-env="stage"] {
  background: rgba(217, 119, 6, 0.1);
  color: #d97706;
}

.card-avatar[data-env="dev"] {
  background: rgba(22, 163, 74, 0.1);
  color: #16a34a;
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

.footer-stats {
  color: #9ca3af;
}

.footer-date {
  color: #9ca3af;
}

/* ── 새 워크스페이스 카드 (dashed) ──────────────────────── */
.card-new {
  background: transparent;
  border: 2px dashed #d1d5db;
  border-radius: 10px;
  padding: 14px;
  cursor: pointer;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 10px;
  min-height: 140px;
  color: #9ca3af;
  transition: border-color 0.12s ease, background 0.12s ease, color 0.12s ease;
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

/* ── 모달 ───────────────────────────────────────────────── */
.modal-backdrop {
  position: fixed;
  inset: 0;
  background: rgba(15, 23, 42, 0.3);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 50;
  backdrop-filter: blur(2px);
}

.modal {
  background: #ffffff;
  border: 1px solid rgba(148, 163, 184, 0.24);
  border-radius: 12px;
  padding: 24px;
  max-width: 360px;
  width: 90%;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
  box-shadow: 0 20px 40px rgba(15, 23, 42, 0.12);
}

.modal-title {
  margin: 0;
  font-size: 1rem;
  font-weight: 600;
  color: #0f172a;
}

.modal-desc {
  margin: 0;
  font-size: 0.82rem;
  color: #6b7280;
  text-align: center;
}

/* ── 반응형 ─────────────────────────────────────────────── */
@media (max-width: 1024px) {
  .workspace-grid {
    grid-template-columns: repeat(2, 1fr);
  }
}

@media (max-width: 640px) {
  .page-main {
    padding-inline: 16px;
  }

  .workspace-grid {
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
