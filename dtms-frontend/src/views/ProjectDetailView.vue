<!-- src/views/ProjectDetailView.vue -->
<template>
  <div class="page">
    <AppHeader />

    <main class="page-main">
      <!-- 뒤로가기 -->
      <button class="back-btn" @click="goBack">
        <svg viewBox="0 0 16 16" fill="none">
          <path d="M10 3L5 8l5 5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" />
        </svg>
        프로젝트 목록
      </button>

      <!-- 페이지 헤더 -->
      <div class="page-header">
        <div class="header-left">
          <h1 class="page-title">{{ project?.name || "프로젝트 상세" }}</h1>
          <p class="page-desc">{{ project?.description || "프로젝트 설명이 없습니다." }}</p>
          <div v-if="project" class="tag-row">
            <span
              class="db-tag"
              :class="project.dbConnection.dbType === 'MYSQL' ? 'db-mysql' : 'db-pg'"
            >{{ project.dbConnection.dbType }}</span>
            <span class="env-tag">Local Preview</span>
          </div>
        </div>

        <div v-if="project" class="meta-card">
          <p class="meta-card-title">DB 연결 정보</p>
          <dl class="meta-list">
            <div class="meta-row">
              <dt>Host</dt>
              <dd>{{ project.dbConnection.host }}</dd>
            </div>
            <div class="meta-row">
              <dt>Port</dt>
              <dd>{{ project.dbConnection.port }}</dd>
            </div>
            <div class="meta-row">
              <dt>Database</dt>
              <dd class="dd-accent">{{ project.dbConnection.databaseName }}</dd>
            </div>
            <div class="meta-row">
              <dt>User</dt>
              <dd>{{ project.dbConnection.username }}</dd>
            </div>
          </dl>
        </div>
      </div>

      <!-- ERD 섹션 -->
      <section v-if="project" class="erd-section">
        <div class="section-header">
          <div>
            <h2 class="section-title">ERD 설계</h2>
            <p class="section-sub">테이블을 드래그해서 위치를 조정하고, 컬럼과 관계를 편집할 수 있습니다.</p>
          </div>
          <div class="section-actions">
            <button class="btn-secondary">DDL 미리보기</button>
            <button class="btn-secondary">Migration 생성</button>
          </div>
        </div>

        <div class="erd-card">
          <ERDCanvas v-model:erd="erd" />
        </div>
      </section>

      <!-- 로딩 -->
      <div v-else class="loading-wrap">
        <div class="spinner" />
        <p class="loading-text">프로젝트 정보를 불러오는 중...</p>
      </div>
    </main>
  </div>
</template>

<script setup lang="ts">
import { onMounted, ref } from "vue";
import { useRoute, useRouter } from "vue-router";
import ERDCanvas from "../components/ERDCanvas.vue";
import AppHeader from "../components/AppHeader.vue";
import type { ErdModel } from "../api/dtmsApi";

const route = useRoute();
const router = useRouter();

const projectId = Number(route.params.id);
const project = ref<any>(null);
const erd = ref<ErdModel>({ tables: [], relations: [] });

const loadProject = async () => {
  const dummy = {
    id: projectId,
    name:
      projectId === 1
        ? "User Service"
        : projectId === 2
          ? "Order Service"
          : "Inventory Service",
    description: "이 프로젝트는 더미 데이터를 기반으로 합니다.",
    dbConnection: {
      dbType: projectId === 2 ? "POSTGRES" : "MYSQL",
      host:
        projectId === 1
          ? "localhost"
          : projectId === 2
            ? "prod-db.example.com"
            : "192.168.0.10",
      port: projectId === 2 ? 5432 : 3306,
      databaseName:
        projectId === 1 ? "user_db" : projectId === 2 ? "order" : "inventory",
      username: "root",
      password: "",
    },
    erdJson: {
      tables: [
        {
          id: "tbl_users",
          name: "users",
          x: 200,
          y: 150,
          columns: [
            { id: "u1", name: "id", type: "BIGINT", nullable: false, primaryKey: true },
            { id: "u2", name: "email", type: "VARCHAR(255)", nullable: false, primaryKey: false },
            { id: "u3", name: "created_at", type: "DATETIME", nullable: false, primaryKey: false },
          ],
        },
        {
          id: "tbl_orders",
          name: "orders",
          x: 650,
          y: 320,
          columns: [
            { id: "o1", name: "id", type: "BIGINT", nullable: false, primaryKey: true },
            { id: "o2", name: "user_id", type: "BIGINT", nullable: false, primaryKey: false },
            { id: "o3", name: "amount", type: "INT", nullable: false, primaryKey: false },
          ],
        },
      ],
      relations: [
        { id: "rel_users_orders", fromTableId: "tbl_orders", toTableId: "tbl_users" },
      ],
    },
  };

  project.value = dummy;
  erd.value = dummy.erdJson;
};

const goBack = () => {
  router.push({ name: "projectList" });
};

onMounted(loadProject);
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
  padding: 24px 24px 60px;
}

/* ── 뒤로가기 ───────────────────────────────────────────── */
.back-btn {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  border: none;
  background: transparent;
  color: #6b7280;
  font-size: 0.82rem;
  padding: 0;
  margin-bottom: 20px;
  cursor: pointer;
  transition: color 0.12s ease;
}

.back-btn svg {
  width: 14px;
  height: 14px;
}

.back-btn:hover {
  color: #2563eb;
}

/* ── 페이지 헤더 ────────────────────────────────────────── */
.page-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 24px;
  margin-bottom: 28px;
}

.header-left {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.page-title {
  margin: 0;
  font-size: 1.5rem;
  font-weight: 600;
  letter-spacing: -0.03em;
  color: #0f172a;
}

.page-desc {
  margin: 0;
  font-size: 0.86rem;
  color: #6b7280;
  line-height: 1.5;
}

/* ── 태그 ───────────────────────────────────────────────── */
.tag-row {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-top: 4px;
}

.db-tag {
  padding: 2px 8px;
  border-radius: 4px;
  font-size: 0.72rem;
  font-weight: 600;
  letter-spacing: 0.04em;
}

.db-mysql {
  background: rgba(245, 158, 11, 0.12);
  color: #f59e0b;
  border: 1px solid rgba(245, 158, 11, 0.3);
}

.db-pg {
  background: rgba(129, 140, 248, 0.12);
  color: #818cf8;
  border: 1px solid rgba(129, 140, 248, 0.3);
}

.env-tag {
  padding: 2px 8px;
  border-radius: 4px;
  font-size: 0.72rem;
  background: #f3f4f6;
  color: #4b5563;
  border: 1px solid #e5e7eb;
}

/* ── DB 메타 카드 ────────────────────────────────────────── */
.meta-card {
  background: #ffffff;
  border: 1px solid rgba(148, 163, 184, 0.24);
  border-radius: 10px;
  padding: 16px 18px;
  min-width: 260px;
  flex-shrink: 0;
}

.meta-card-title {
  margin: 0 0 10px;
  font-size: 0.78rem;
  font-weight: 600;
  color: #4b5563;
}

.meta-list {
  margin: 0;
}

.meta-row {
  display: flex;
  justify-content: space-between;
  gap: 16px;
  font-size: 0.78rem;
  padding: 4px 0;
  border-bottom: 1px solid #f3f4f6;
}

.meta-row:last-child {
  border-bottom: none;
}

.meta-row dt {
  color: #9ca3af;
}

.meta-row dd {
  margin: 0;
  color: #111827;
  text-align: right;
  font-family: "Fira Code", "Cascadia Code", monospace;
  font-size: 0.76rem;
}

.dd-accent {
  color: #2563eb !important;
}

/* ── ERD 섹션 ───────────────────────────────────────────── */
.erd-section {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-end;
  gap: 16px;
}

.section-title {
  margin: 0;
  font-size: 1.05rem;
  font-weight: 600;
  letter-spacing: -0.02em;
  color: #0f172a;
}

.section-sub {
  margin: 4px 0 0;
  font-size: 0.8rem;
  color: #6b7280;
  line-height: 1.5;
}

.section-actions {
  display: flex;
  gap: 8px;
  flex-shrink: 0;
}

.btn-secondary {
  border-radius: 999px;
  border: 1px solid #d1d5db;
  background: #ffffff;
  padding: 7px 14px;
  font-size: 0.78rem;
  font-weight: 500;
  cursor: pointer;
  color: #374151;
  white-space: nowrap;
  transition: border-color 0.12s ease, background 0.12s ease, color 0.12s ease;
}

.btn-secondary:hover {
  border-color: #2563eb;
  color: #2563eb;
  background: rgba(37, 99, 235, 0.04);
}

/* ── ERD 캔버스 카드 ────────────────────────────────────── */
.erd-card {
  background: #ffffff;
  border: 1px solid rgba(148, 163, 184, 0.24);
  border-radius: 10px;
  padding: 8px;
  overflow: hidden;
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

/* ── 반응형 ─────────────────────────────────────────────── */
@media (max-width: 900px) {
  .page-main {
    padding-inline: 16px;
  }

  .page-header {
    flex-direction: column;
    gap: 16px;
  }

  .meta-card {
    width: 100%;
    min-width: 0;
  }

  .section-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 10px;
  }
}
</style>
