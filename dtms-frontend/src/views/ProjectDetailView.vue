<!-- src/views/ProjectDetailView.vue -->
<template>
  <div class="page">
    <div class="page-inner">
      <!-- 상단: 뒤로가기 -->
      <button class="back-button" @click="goBack">
        ← 프로젝트 목록으로
      </button>

      <!-- 헤더 + 메타 정보 -->
      <header class="header">
        <div class="header-main">
          <h1 class="project-title">
            {{ project?.name || "프로젝트 상세" }}
          </h1>
          <p class="project-desc">
            {{ project?.description || "프로젝트 설명이 없습니다." }}
          </p>

          <div class="tag-row" v-if="project">
            <span class="tag db-type-tag">{{ project.dbConnection.dbType }}</span>
            <span class="tag env-tag">Dummy · Local Preview</span>
          </div>
        </div>

        <div v-if="project" class="header-meta">
          <div class="meta-title">DB 연결 정보</div>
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
              <dd>{{ project.dbConnection.databaseName }}</dd>
            </div>
            <div class="meta-row">
              <dt>User</dt>
              <dd>{{ project.dbConnection.username }}</dd>
            </div>
          </dl>
        </div>
      </header>

      <!-- 본문: ERD 영역 -->
      <main class="content">
        <section v-if="project" class="erd-section">
          <div class="erd-section-header">
            <div>
              <h2 class="erd-title">ERD 설계</h2>
              <p class="erd-subtitle">
                테이블을 드래그해서 위치를 조정하고, 컬럼과 관계를 편집할 수 있습니다.
              </p>
            </div>

            <div class="erd-actions">
              <button class="secondary-btn">DDL 미리보기</button>
              <button class="secondary-btn">Migration 생성</button>
            </div>
          </div>

          <div class="erd-card">
            <ERDCanvas v-model:erd="erd" />
          </div>
        </section>

        <section v-else class="loading-state">
          <p>프로젝트 정보를 불러오는 중...</p>
        </section>
      </main>
    </div>
  </div>
</template>

<script setup lang="ts">
import { onMounted, ref } from "vue";
import { useRoute, useRouter } from "vue-router";
import ERDCanvas from "../components/ERDCanvas.vue";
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
            {
              id: "u1",
              name: "id",
              type: "BIGINT",
              nullable: false,
              primaryKey: true,
            },
            {
              id: "u2",
              name: "email",
              type: "VARCHAR(255)",
              nullable: false,
              primaryKey: false,
            },
            {
              id: "u3",
              name: "created_at",
              type: "DATETIME",
              nullable: false,
              primaryKey: false,
            },
          ],
        },
        {
          id: "tbl_orders",
          name: "orders",
          x: 650,
          y: 320,
          columns: [
            {
              id: "o1",
              name: "id",
              type: "BIGINT",
              nullable: false,
              primaryKey: true,
            },
            {
              id: "o2",
              name: "user_id",
              type: "BIGINT",
              nullable: false,
              primaryKey: false,
            },
            {
              id: "o3",
              name: "amount",
              type: "INT",
              nullable: false,
              primaryKey: false,
            },
          ],
        },
      ],
      relations: [
        {
          id: "rel_users_orders",
          fromTableId: "tbl_orders",
          toTableId: "tbl_users",
          // 컬럼 단위 FK까지 나중에 확장 가능
        },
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
/* 전체 레이아웃: 리스트 페이지와 톤 통일 */
.page {
  width: 100%;
  min-height: 100vh;
  display: flex;
  justify-content: center;
  align-items: flex-start;
  box-sizing: border-box;
  padding: 32px 16px;
  background: radial-gradient(circle at top, #e5edff 0, #f9fafb 45%, #f9fafb 100%);
  font-family: "Pretendard", "Noto Sans KR", -apple-system, BlinkMacSystemFont,
    "Segoe UI", system-ui, sans-serif;
  color: #0f172a;
}

.page-inner {
  width: 1100px;
  max-width: 100%;
  margin-top: 8px;
  margin-bottom: 24px;
  padding: 24px 28px 32px;
  background: #ffffff;
  border-radius: 18px;
  border: 1px solid rgba(148, 163, 184, 0.25);
  box-shadow: 0 18px 45px rgba(15, 23, 42, 0.12);
  box-sizing: border-box;
}

/* 뒤로가기 버튼 */
.back-button {
  border: none;
  background: transparent;
  color: #6b7280;
  font-size: 12px;
  padding: 0;
  margin-bottom: 18px;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  gap: 4px;
}

.back-button:hover {
  color: #374151;
}

/* 헤더 레이아웃 */
.header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 32px;
  margin-bottom: 24px;
}

.header-main {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.project-title {
  font-size: 1.5rem;
  font-weight: 700;
  margin: 0;
  letter-spacing: -0.03em;
}

.project-desc {
  font-size: 0.86rem;
  margin: 0;
  color: #6b7280;
  line-height: 1.5;
}

/* 태그 라인 */
.tag-row {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-top: 6px;
}

.tag {
  font-size: 0.72rem;
  padding: 2px 10px;
  border-radius: 999px;
  line-height: 1.3;
}

.db-type-tag {
  background: #eef2ff;
  color: #4338ca;
  font-weight: 600;
}

.env-tag {
  background: #f3f4f6;
  color: #4b5563;
}

/* 오른쪽 DB 메타 카드 */
.header-meta {
  padding: 10px 14px;
  border-radius: 14px;
  border: 1px solid #e5e7eb;
  background: #f9fafb;
  min-width: 260px;
}

.meta-title {
  font-size: 0.78rem;
  font-weight: 600;
  color: #4b5563;
  margin-bottom: 8px;
}

.meta-list {
  margin: 0;
}

.meta-row {
  display: flex;
  justify-content: space-between;
  gap: 12px;
  font-size: 0.78rem;
  padding: 3px 0;
}

.meta-row dt {
  color: #6b7280;
}

.meta-row dd {
  margin: 0;
  color: #111827;
  text-align: right;
}

/* 본문 */
.content {
  margin-top: 8px;
}

/* ERD 섹션 */
.erd-section {
  margin-top: 12px;
}

.erd-section-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-end;
  gap: 16px;
  margin-bottom: 12px;
}

.erd-title {
  font-size: 1.05rem;
  font-weight: 600;
  margin: 0;
  letter-spacing: -0.02em;
}

.erd-subtitle {
  font-size: 0.8rem;
  color: #6b7280;
  margin: 4px 0 0;
  line-height: 1.5;
}

/* 상단 우측 액션 버튼 */
.erd-actions {
  display: flex;
  gap: 8px;
}

.secondary-btn {
  border-radius: 999px;
  border: 1px solid #d1d5db;
  background: #ffffff;
  padding: 6px 12px;
  font-size: 0.78rem;
  cursor: pointer;
  color: #374151;
  transition: background 0.12s ease, border-color 0.12s ease, box-shadow 0.12s ease;
  white-space: nowrap;
}

.secondary-btn:hover {
  background: #f3f4f6;
  border-color: #9ca3af;
  box-shadow: 0 4px 10px rgba(15, 23, 42, 0.08);
}

/* ERD 캔버스 카드 */
.erd-card {
  border-radius: 14px;
  border: 1px solid #e5e7eb;
  background: #ffffff;
  padding: 8px;
  box-sizing: border-box;
  overflow: hidden;
}

/* 로딩 상태 */
.loading-state {
  margin-top: 80px;
  text-align: center;
  color: #6b7280;
  font-size: 0.86rem;
}

/* 반응형 */
@media (max-width: 900px) {
  .page {
    padding: 20px 12px;
  }

  .page-inner {
    margin-top: 0;
    margin-bottom: 16px;
    padding: 20px 16px 28px;
  }

  .header {
    flex-direction: column;
    gap: 16px;
  }

  .header-meta {
    width: 100%;
  }

  .erd-section-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 10px;
  }

  .erd-actions {
    align-self: flex-start;
  }
}
</style>
