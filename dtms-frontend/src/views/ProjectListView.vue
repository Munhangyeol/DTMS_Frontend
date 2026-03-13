<!-- src/views/ProjectListView.vue -->
<template>
  <div class="page">
    <AppHeader />

    <main class="page-main">
      <!-- 페이지 헤더 -->
      <div class="page-header">
        <h1 class="page-title">All projects</h1>
        <button class="btn-new" @click="openCreateModal">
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

      <!-- 에러 배너 -->
      <div v-if="projectStore.error" class="error-banner">
        <span>{{ projectStore.error }}</span>
        <button class="retry-btn" @click="projectStore.loadProjects()">다시 시도</button>
      </div>

      <!-- 로딩 -->
      <div v-if="projectStore.isLoading" class="loading-wrap">
        <div class="spinner" />
        <p class="loading-text">Loading projects...</p>
      </div>

      <!-- 그리드 -->
      <template v-else-if="!projectStore.error">
        <div class="project-grid">
          <!-- 프로젝트 카드 -->
          <article
            v-for="p in filteredProjects"
            :key="p.id"
            class="project-card"
            @click="goDetail(p.id)"
          >
            <div class="card-header">
              <span class="status-dot" />
              <div class="card-header-right">
                <span
                  class="db-tag"
                  :class="p.dbConnection.dbType === 'MYSQL' ? 'db-mysql' : 'db-pg'"
                >{{ p.dbConnection.dbType }}</span>

                <!-- 카드 메뉴 -->
                <div class="card-menu" @click.stop>
                  <button class="menu-trigger" @click="toggleMenu(p.id)">⋮</button>
                  <div v-if="activeMenuId === p.id" class="menu-dropdown">
                    <button class="menu-item" @click="openEditModal(p)">편집</button>
                    <button class="menu-item menu-item-danger" @click="confirmDelete(p)">삭제</button>
                  </div>
                </div>
              </div>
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
          <button class="card-new" @click="openCreateModal">
            <span class="card-new-icon">+</span>
            <span class="card-new-label">New project</span>
          </button>
        </div>

        <!-- 빈 상태 -->
        <div v-if="filteredProjects.length === 0" class="empty-state">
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
            {{ searchQuery ? "Try a different keyword" : "Create your first project to get started" }}
          </p>
          <button v-if="!searchQuery" class="btn-new" @click="openCreateModal">
            <span class="btn-icon">+</span> New project
          </button>
        </div>
      </template>
    </main>

    <!-- 생성/편집 모달 -->
    <ProjectFormModal
      v-if="showModal"
      :edit-target="editTarget ?? undefined"
      @close="closeModal"
      @created="onCreated"
      @updated="onUpdated"
    />

    <!-- 삭제 확인 다이얼로그 -->
    <div v-if="deleteTarget" class="backdrop" @mousedown.self="deleteTarget = null">
      <div class="confirm-dialog">
        <h3 class="confirm-title">프로젝트 삭제</h3>
        <p class="confirm-msg">
          <strong>{{ deleteTarget.name }}</strong> 프로젝트를 삭제하시겠습니까?<br />
          이 작업은 되돌릴 수 없습니다.
        </p>
        <div class="confirm-actions">
          <button class="btn-cancel" @click="deleteTarget = null" :disabled="deleteLoading">취소</button>
          <button class="btn-danger" @click="executeDelete" :disabled="deleteLoading">
            <span v-if="deleteLoading" class="btn-spinner" />
            {{ deleteLoading ? '삭제 중...' : '삭제' }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, computed, onBeforeUnmount } from "vue";
import { useRouter } from "vue-router";
import { useProjectStore } from "@/stores/project";
import type { Project } from "@/api/dtmsApi";
import ProjectFormModal from "../components/ProjectFormModal.vue";
import AppHeader from "../components/AppHeader.vue";

const router = useRouter();
const projectStore = useProjectStore();

const showModal = ref(false);
const editTarget = ref<Project | null>(null);
const deleteTarget = ref<Project | null>(null);
const deleteLoading = ref(false);
const activeMenuId = ref<number | null>(null);
const sortOption = ref<"recent" | "name">("recent");
const searchQuery = ref("");

/** 검색 + 정렬 */
const filteredProjects = computed(() => {
  let list = [...projectStore.projects];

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

function openCreateModal() {
  editTarget.value = null;
  showModal.value = true;
}

function openEditModal(project: Project) {
  editTarget.value = project;
  showModal.value = true;
  activeMenuId.value = null;
}

function closeModal() {
  showModal.value = false;
  editTarget.value = null;
}

const onCreated = (_project: Project) => {
  closeModal();
};

const onUpdated = (_project: Project) => {
  closeModal();
};

function confirmDelete(project: Project) {
  deleteTarget.value = project;
  activeMenuId.value = null;
}

const executeDelete = async () => {
  if (!deleteTarget.value) return;
  deleteLoading.value = true;
  try {
    await projectStore.removeProject(deleteTarget.value.id);
    deleteTarget.value = null;
  } catch (e: any) {
    alert("삭제 실패: " + (e.response?.data?.message ?? e.message));
  } finally {
    deleteLoading.value = false;
  }
};

function toggleMenu(id: number) {
  activeMenuId.value = activeMenuId.value === id ? null : id;
}

const goDetail = (id: number) => {
  router.push({ name: "projectDetail", params: { id } });
};

/** "2025-11-30" → "Nov 30, 2025" */
const formatDate = (value: string) => {
  if (!value) return "-";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return value;
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
};

// 메뉴 외부 클릭 시 닫기
const onDocumentClick = (e: MouseEvent) => {
  const target = e.target as HTMLElement;
  if (!target.closest(".card-menu")) {
    activeMenuId.value = null;
  }
};

onMounted(() => {
  projectStore.loadProjects();
  document.addEventListener("click", onDocumentClick);
});

onBeforeUnmount(() => {
  document.removeEventListener("click", onDocumentClick);
});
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

.btn-icon {
  font-size: 0.9rem;
  line-height: 1;
}

/* ── 필터 바 ────────────────────────────────────────────── */
.filter-bar {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 20px;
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

.search-input::placeholder { color: #9ca3af; }
.search-input:focus { border-color: #2563eb; }

.sort-select {
  padding: 8px 12px;
  border-radius: 6px;
  border: 1px solid #d1d5db;
  background: #ffffff;
  color: #0f172a;
  font-size: 0.84rem;
  outline: none;
  cursor: pointer;
}

.sort-select:focus { border-color: #2563eb; }

/* ── 에러 배너 ──────────────────────────────────────────── */
.error-banner {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 12px 16px;
  margin-bottom: 20px;
  background: #fef2f2;
  border: 1px solid #fecaca;
  border-radius: 8px;
  font-size: 0.84rem;
  color: #dc2626;
}

.retry-btn {
  padding: 5px 12px;
  border: 1px solid #fca5a5;
  border-radius: 5px;
  background: #ffffff;
  color: #dc2626;
  font-size: 0.8rem;
  cursor: pointer;
  white-space: nowrap;
  transition: background 0.12s;
}

.retry-btn:hover { background: #fee2e2; }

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

@keyframes spin { to { transform: rotate(360deg); } }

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

.project-card:active { transform: translateY(0); }

/* card-header */
.card-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 10px;
}

.card-header-right {
  display: flex;
  align-items: center;
  gap: 6px;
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

/* 카드 메뉴 */
.card-menu {
  position: relative;
}

.menu-trigger {
  background: none;
  border: none;
  cursor: pointer;
  padding: 2px 6px;
  border-radius: 4px;
  color: #9ca3af;
  font-size: 1.1rem;
  line-height: 1;
  transition: background 0.1s, color 0.1s;
}

.menu-trigger:hover {
  background: #f3f4f6;
  color: #374151;
}

.menu-dropdown {
  position: absolute;
  right: 0;
  top: calc(100% + 4px);
  background: #ffffff;
  border: 1px solid #e5e7eb;
  border-radius: 7px;
  box-shadow: 0 8px 24px rgba(15, 23, 42, 0.12);
  z-index: 50;
  min-width: 100px;
  overflow: hidden;
}

.menu-item {
  display: block;
  width: 100%;
  padding: 8px 14px;
  background: none;
  border: none;
  font-size: 0.84rem;
  color: #374151;
  text-align: left;
  cursor: pointer;
  transition: background 0.1s;
}

.menu-item:hover { background: #f9fafb; }

.menu-item-danger { color: #dc2626; }
.menu-item-danger:hover { background: #fef2f2; }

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

.avatar-mysql { background: rgba(245, 158, 11, 0.15); color: #f59e0b; }
.avatar-pg    { background: rgba(129, 140, 248, 0.15); color: #818cf8; }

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
  margin: 4px 0 0;
  font-size: 0.8rem;
  color: #6b7280;
  line-height: 1.5;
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

.footer-date { color: #9ca3af; }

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

.card-new-icon { font-size: 1.6rem; line-height: 1; }
.card-new-label { font-size: 0.84rem; font-weight: 500; }

/* ── 빈 상태 ────────────────────────────────────────────── */
.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
  padding: 80px 0 40px;
  text-align: center;
}

.empty-icon { width: 48px; height: 48px; color: #4b5563; margin-bottom: 4px; }
.empty-icon svg { width: 100%; height: 100%; }

.empty-title { margin: 0; font-size: 1rem; font-weight: 600; color: #111827; }
.empty-sub   { margin: 0; font-size: 0.84rem; color: #6b7280; }

/* ── 삭제 확인 다이얼로그 ───────────────────────────────── */
.backdrop {
  position: fixed;
  inset: 0;
  background: rgba(15, 23, 42, 0.45);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 200;
  padding: 16px;
}

.confirm-dialog {
  background: #ffffff;
  border-radius: 12px;
  padding: 28px 28px 24px;
  width: 100%;
  max-width: 380px;
  box-shadow: 0 20px 60px rgba(15, 23, 42, 0.18);
  font-family: "Pretendard", "Noto Sans KR", -apple-system, BlinkMacSystemFont, sans-serif;
}

.confirm-title {
  margin: 0 0 12px;
  font-size: 1rem;
  font-weight: 600;
  color: #0f172a;
}

.confirm-msg {
  margin: 0 0 20px;
  font-size: 0.86rem;
  color: #4b5563;
  line-height: 1.6;
}

.confirm-actions {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
}

.btn-cancel {
  padding: 8px 16px;
  border: 1px solid #e5e7eb;
  border-radius: 7px;
  background: #ffffff;
  font-size: 0.86rem;
  font-weight: 500;
  color: #374151;
  cursor: pointer;
  transition: background 0.12s;
}

.btn-cancel:hover:not(:disabled) { background: #f9fafb; }
.btn-cancel:disabled { opacity: 0.5; cursor: not-allowed; }

.btn-danger {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  padding: 8px 18px;
  border: none;
  border-radius: 7px;
  background: #dc2626;
  font-size: 0.86rem;
  font-weight: 500;
  color: #ffffff;
  cursor: pointer;
  transition: background 0.12s;
}

.btn-danger:hover:not(:disabled) { background: #b91c1c; }
.btn-danger:disabled { opacity: 0.65; cursor: not-allowed; }

.btn-spinner {
  width: 14px;
  height: 14px;
  border-radius: 50%;
  border: 2px solid rgba(255,255,255,0.35);
  border-top-color: #ffffff;
  animation: spin 0.7s linear infinite;
  flex-shrink: 0;
}

/* ── 반응형 ─────────────────────────────────────────────── */
@media (max-width: 1024px) {
  .project-grid { grid-template-columns: repeat(2, 1fr); }
}

@media (max-width: 640px) {
  .page-main { padding-inline: 16px; }
  .project-grid { grid-template-columns: 1fr; }
  .filter-bar { flex-direction: column; align-items: stretch; }
  .search-wrap { max-width: 100%; }
}
</style>
