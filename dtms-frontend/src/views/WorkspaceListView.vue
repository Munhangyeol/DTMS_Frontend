<!-- src/views/WorkspaceListView.vue -->
<template>
  <div class="page">
    <!-- 상단 글로벌 헤더 -->
    <AppHeader />

    <!-- 메인 컨텐츠 -->
    <main class="page-main">
      <section class="page-hero">
        <div class="hero-left">
          <div class="hero-badge">WORKSPACES</div>
          <h1 class="hero-title">조직/팀 단위로 DB 프로젝트를 묶어 관리하세요</h1>
          <p class="hero-subtitle">
            팀, 스쿼드, 서비스 도메인 단위로 워크스페이스를 분리하고
            각 워크스페이스마다 DB 연결, 권한, 마이그레이션 정책을 관리합니다.
          </p>
        </div>

        <div class="hero-right">
          <button class="primary-btn" @click="showCreateModal = true">
            새 워크스페이스 생성
          </button>
        </div>
      </section>

      <section class="page-meta">
        <div class="meta-left">
          <span class="meta-label">전체 워크스페이스</span>
          <span class="meta-value">{{ workspaces.length }}개</span>
        </div>
        <div class="meta-right">
          <select class="meta-select" v-model="filterEnv">
            <option value="all">전체 환경</option>
            <option value="prod">운영(Production)</option>
            <option value="stage">스테이징(Staging)</option>
            <option value="dev">개발(Development)</option>
          </select>
        </div>
      </section>

      <section class="project-section">
        <!-- ✅ 로딩 상태 -->
        <div v-if="isLoading" class="loading-state">
          <div class="loading-spinner"></div>
          <p class="loading-title">워크스페이스를 불러오는 중입니다</p>
          <p class="loading-sub">
            실제 API 연동 후에는 이 구간에서 최신 워크스페이스 정보를 가져옵니다.
          </p>
        </div>

        <!-- ✅ 로딩 끝났을 때 -->
        <template v-else>
          <div v-if="filteredWorkspaces.length" class="project-list">
            <article
              v-for="w in filteredWorkspaces"
              :key="w.id"
              class="project-row"
            >
              <div class="row-main">
                <div class="row-title-line">
                  <h2 class="row-title">{{ w.name }}</h2>
                  <span class="pill pill-id">WS-{{ w.id }}</span>
                  <span class="pill pill-env" :data-env="w.env">
                    {{ envLabel(w.env) }}
                  </span>
                </div>

                <p class="row-desc">
                  {{ w.description || "워크스페이스 설명이 없습니다." }}
                </p>

                <div class="row-tags">
                  <span class="tag-chip subtle">
                    프로젝트 {{ w.projectCount }}개
                  </span>
                  <span class="tag-chip subtle">
                    멤버 {{ w.memberCount }}명
                  </span>
                  <span class="tag-chip subtle">
                    기본 DB: {{ w.defaultDbType }}
                  </span>
                </div>
              </div>

              <div class="row-meta">
                <div class="meta-block">
                  <span class="meta-label">기본 승인 정책</span>
                  <span class="meta-value">
                    {{ w.requireApproval ? "리뷰 후 배포" : "바로 배포" }}
                  </span>
                </div>
                <div class="meta-block">
                  <span class="meta-label">최근 활동</span>
                  <span class="meta-value">
                    {{ formatDate(w.lastActivityAt) }}
                  </span>
                </div>
              </div>
            </article>
          </div>

          <!-- 빈 상태 -->
          <div v-else class="empty-state">
            <div class="empty-icon">🧩</div>
            <h3>등록된 워크스페이스가 없습니다.</h3>
            <p>
              팀/조직 단위로 워크스페이스를 만들고,<br />
              DB 프로젝트와 권한을 한 번에 관리해 보세요.
            </p>
            <button class="primary-btn" @click="showCreateModal = true">
              첫 워크스페이스 만들기
            </button>
          </div>
        </template>
      </section>
    </main>

    <!-- TODO: 실제 모달 컴포넌트로 교체 -->
    <div
      v-if="showCreateModal"
      class="dummy-modal-backdrop"
      @click.self="showCreateModal = false"
    >
      <div class="dummy-modal">
        <h3>워크스페이스 생성 (UI만 제작됨)</h3>
        <p>실제 생성 기능은 나중에 API 연동 시 구현하면 됩니다.</p>
        <button class="primary-btn" @click="showCreateModal = false">
          닫기
        </button>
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
const showCreateModal = ref(false);
const isLoading = ref(true);

const loadWorkspaces = () => {
  isLoading.value = true;

  // TODO: 실제 API 응답으로 교체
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
  if (filterEnv.value === "all") return workspaces.value;
  return workspaces.value.filter((w) => w.env === filterEnv.value);
});

const envLabel = (env: WorkspaceEnv) => {
  switch (env) {
    case "prod":
      return "Production";
    case "stage":
      return "Staging";
    case "dev":
      return "Development";
  }
};

/** ✅ 날짜 포맷: "2025-11-30" -> "2025.11.30" */
const formatDate = (value: string) => {
  if (!value) return "-";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return value;

  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}.${m}.${day}`;
};

onMounted(loadWorkspaces);
</script>

<style scoped>
.page {
  min-height: 100vh;
  background: radial-gradient(circle at top, #e5edff 0, #f9fafb 45%, #f9fafb 100%);
  color: #0f172a;
  font-family: "Pretendard", "Noto Sans KR", -apple-system, BlinkMacSystemFont,
    "Segoe UI", system-ui, sans-serif;
}

.page-main {
  max-width: 1120px;
  margin: 0 auto;
  padding: 24px 24px 40px;
}

/* ===== 히어로 영역 ===== */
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
  max-width: 480px;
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

/* ===== 메타 영역 ===== */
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

/* ===== 로딩 상태 ===== */
.loading-state {
  text-align: center;
  padding: 60px 16px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
  color: #6b7280;
}

.loading-spinner {
  width: 28px;
  height: 28px;
  border-radius: 999px;
  border: 3px solid #e5edff;
  border-top-color: #1d4ed8;
  animation: spin 0.8s linear infinite;
  margin-bottom: 4px;
}

.loading-title {
  font-size: 0.9rem;
  font-weight: 500;
  color: #374151;
}

.loading-sub {
  font-size: 0.8rem;
  color: #9ca3af;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

/* ===== 리스트 & 카드 ===== */
.project-section {
  margin-top: 4px;
}

.project-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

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
  flex-wrap: wrap;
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

/* 오른쪽 메타 */
.row-meta {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 6px;
  font-size: 0.75rem;
  color: #6b7280;
  min-width: 160px;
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

.pill-env[data-env="prod"] {
  background: #fee2e2;
  color: #b91c1c;
}

.pill-env[data-env="stage"] {
  background: #fef3c7;
  color: #92400e;
}

.pill-env[data-env="dev"] {
  background: #dcfce7;
  color: #166534;
}

/* 빈 상태 */
.empty-state {
  text-align: center;
  padding: 60px 24px;
  border-radius: 16px;
  border: 1px dashed #e5e7eb;
  background: #f9fafb;
}

.empty-icon {
  font-size: 1.7rem;
  margin-bottom: 8px;
}

.empty-state h3 {
  font-size: 1.05rem;
  margin-bottom: 6px;
  color: #111827;
}

.empty-state p {
  font-size: 0.86rem;
  color: #6b7280;
  margin-bottom: 18px;
  line-height: 1.6;
}

/* 임시 모달 */
.dummy-modal-backdrop {
  position: fixed;
  inset: 0;
  background: rgba(15, 23, 42, 0.35);
  display: flex;
  align-items: center;
  justify-content: center;
}

.dummy-modal {
  background: #ffffff;
  border-radius: 16px;
  padding: 20px 24px;
  max-width: 360px;
  width: 90%;
  text-align: center;
}

/* 반응형 */
@media (max-width: 768px) {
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
