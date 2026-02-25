<!-- src/views/ProjectListView.vue -->
<template>
  <div class="page">
    <AppHeader />

    <!-- 메인 컨텐츠 -->
    <main class="page-main">
      <!-- 상단 히어로 -->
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
          <p class="hero-right-caption">
            나중에 언제든지 프로젝트 설정에서 수정할 수 있어요.
          </p>
        </div>
      </section>

      <!-- 상단 메타 / 정렬 -->
      <section class="page-meta">
        <div class="meta-left">
          <span class="meta-label">전체 프로젝트</span>
          <span class="meta-value">{{ projects.length }}개</span>
        </div>
        <div class="meta-right">
          <label class="meta-sort-label">
            정렬
            <select class="meta-select" v-model="sortOption">
              <option value="recent">최근 수정순</option>
              <option value="name">이름순</option>
            </select>
          </label>
        </div>
      </section>

      <section class="project-section">
        <!-- 로딩 상태 -->
        <div v-if="isLoading" class="loading-state">
          <div class="loading-dot-row">
            <span class="loading-dot" />
            <span class="loading-dot" />
            <span class="loading-dot" />
          </div>
          <p class="loading-title">프로젝트를 불러오는 중이에요</p>
          <p class="loading-sub">
            잠시 후, 팀에서 사용하는 DB 프로젝트들이 한눈에 정리됩니다.
          </p>
        </div>

        <!-- 로딩 끝났을 때 -->
        <template v-else>
          <!-- 프로젝트 리스트 -->
          <div v-if="projects.length" class="project-list">
            <article
              v-for="p in sortedProjects"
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
                  <span class="tag-chip strong">{{ p.dbConnection.dbType }}</span>
                  <span class="tag-chip subtle">
                    {{ p.dbConnection.host }}:{{ p.dbConnection.port }}
                  </span>
                  <span class="tag-chip subtle db-name">
                    {{ p.dbConnection.databaseName }}
                  </span>
                </div>
              </div>

              <div class="row-right">
                <div class="row-meta">
                  <div class="meta-block">
                    <span class="meta-label">최근 수정</span>
                    <span class="meta-value">
                      {{ formatDate(p.updatedAt) }}
                    </span>
                  </div>
                  <div class="meta-block">
                    <span class="meta-label">생성일</span>
                    <span class="meta-value subtle">
                      {{ formatDate(p.createdAt) }}
                    </span>
                  </div>
                </div>
                <div class="row-chevron">
                  ›
                </div>
              </div>
            </article>
          </div>

          <!-- 빈 상태 -->
          <div v-else class="empty-state">
            <div class="empty-icon">DB</div>
            <h3>아직 등록된 DB 프로젝트가 없어요</h3>
            <p>
              마이크로서비스, 사내 시스템, 분석 DB까지<br />
              각 도메인별 스키마를 프로젝트로 분리해 관리해 보세요.
            </p>
            <button class="primary-btn" @click="showCreateModal = true">
              첫 프로젝트 만들기
            </button>
            <p class="empty-hint">
              예: <span class="hint-pill">User Service</span>
              <span class="hint-pill">Order Service</span>
              <span class="hint-pill">Analytics DWH</span>
            </p>
          </div>
        </template>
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
import { ref, onMounted, computed } from "vue";
import { useRouter, useRoute } from "vue-router";
import { type Project } from "../api/dtmsApi";
import ProjectFormModal from "../components/ProjectFormModal.vue";
import AppHeader from "../components/AppHeader.vue";

const router = useRouter();
const route = useRoute(); // 현재 라우트 정보

const projects = ref<Project[]>([]);
const showCreateModal = ref(false);

const isLoading = ref(true);
const sortOption = ref<"recent" | "name">("recent");

/** 정렬된 프로젝트 리스트 */
const sortedProjects = computed(() => {
  const list = [...projects.value];

  if (sortOption.value === "name") {
    return list.sort((a, b) => a.name.localeCompare(b.name));
  }

  // 최근 수정순: updatedAt 내림차순
  return list.sort((a, b) => {
    const da = new Date(a.updatedAt);
    const db = new Date(b.updatedAt);
    return db.getTime() - da.getTime();
  });
});

const loadProjects = async () => {
  try {
    isLoading.value = true;

    // TODO: 나중에 실제 API 호출로 변경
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

/** 네비게이션용 메서드들 (현재는 AppHeader에서 사용) */
const goProjects = () => router.push({ name: "projectList" });
const goWorkspaces = () => router.push({ name: "workspaceList" });
const goDocs = () => router.push({ name: "docs" });
const goSettings = () => router.push({ name: "settings" });

/** 날짜 포맷: "2025-11-30" -> "2025.11.30" */
const formatDate = (value: string) => {
  if (!value) return "-";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return value;

  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}.${m}.${day}`;
};

onMounted(loadProjects);
</script>

<style scoped>
/* 페이지 배경 & 기본 타이포 */
.page {
  min-height: 100vh;
  background: radial-gradient(circle at top, #e0ebff 0, #f5f7fb 38%, #f5f7fb 100%);
  color: #0f172a;
  font-family: "Pretendard", "Noto Sans KR", -apple-system, BlinkMacSystemFont,
    "Segoe UI", system-ui, sans-serif;
}

.page-main {
  max-width: 1120px;
  margin: 0 auto;
  padding: 24px 24px 40px;
}

/* 히어로 */
.page-hero {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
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
  flex-direction: column;
  align-items: flex-end;
  gap: 6px;
}

.hero-right-caption {
  margin: 0;
  font-size: 0.76rem;
  color: #9ca3af;
}

/* 버튼 */
.primary-btn {
  border-radius: 999px;
  border: 1px solid #2563eb;
  padding: 8px 18px;
  font-size: 0.84rem;
  font-weight: 600;
  background: #2563eb;
  color: #f9fafb;
  cursor: pointer;
  box-shadow: 0 8px 18px rgba(37, 99, 235, 0.35);
  transition: background 0.12s ease, box-shadow 0.12s ease,
    transform 0.06s ease;
}

.primary-btn:hover {
  background: #1d4ed8;
  box-shadow: 0 10px 22px rgba(37, 99, 235, 0.42);
  transform: translateY(-1px);
}

.primary-btn:active {
  transform: translateY(0);
  box-shadow: 0 4px 10px rgba(37, 99, 235, 0.25);
}

/* 메타 영역 */
.page-meta {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 10px;
  font-size: 0.8rem;
  color: #6b7280;
}

.meta-left {
  display: flex;
  align-items: baseline;
  gap: 6px;
}

.meta-label {
  color: #9ca3af;
}

.meta-value {
  font-weight: 600;
  color: #111827;
}

.meta-right {
  display: flex;
  align-items: center;
}

.meta-sort-label {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 0.78rem;
  color: #6b7280;
}

.meta-select {
  border-radius: 999px;
  border: 1px solid #d1d5db;
  padding: 4px 12px;
  font-size: 0.78rem;
  background: #ffffff;
  outline: none;
}

/* 섹션 */
.project-section {
  margin-top: 4px;
}

/* 로딩 상태 */
.loading-state {
  text-align: center;
  padding: 48px 16px 40px;
  color: #6b7280;
}

.loading-dot-row {
  display: inline-flex;
  gap: 6px;
  margin-bottom: 10px;
}

.loading-dot {
  width: 6px;
  height: 6px;
  border-radius: 999px;
  background: #9ca3af;
  animation: loading-bounce 0.9s infinite ease-in-out;
}

.loading-dot:nth-child(2) {
  animation-delay: 0.12s;
}
.loading-dot:nth-child(3) {
  animation-delay: 0.24s;
}

@keyframes loading-bounce {
  0%,
  80%,
  100% {
    transform: scale(0.8);
    opacity: 0.6;
  }
  40% {
    transform: scale(1);
    opacity: 1;
  }
}

.loading-title {
  font-size: 0.9rem;
  margin-bottom: 4px;
}

.loading-sub {
  font-size: 0.8rem;
  color: #9ca3af;
}

/* 리스트 */
.project-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

/* 각 프로젝트 카드 */
.project-row {
  padding: 14px 16px;
  border-radius: 16px;
  border: 1px solid rgba(148, 163, 184, 0.24);
  background: #ffffff;
  display: flex;
  justify-content: space-between;
  align-items: stretch;
  gap: 16px;
  cursor: pointer;
  transition: border-color 0.12s ease, background 0.12s ease,
    box-shadow 0.12s ease, transform 0.06s ease;
}

.project-row:hover {
  border-color: #c7d2fe;
  background: #f9fafb;
  box-shadow: 0 10px 24px rgba(15, 23, 42, 0.08);
  transform: translateY(-1px);
}

.project-row:active {
  transform: translateY(0);
  box-shadow: 0 6px 14px rgba(15, 23, 42, 0.06);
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
  font-size: 0.96rem;
  font-weight: 600;
  letter-spacing: -0.02em;
}

.row-desc {
  margin: 0;
  font-size: 0.8rem;
  color: #6b7280;
}

/* 태그 */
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
  font-weight: 500;
}

.tag-chip.strong {
  background: #e0ebff;
  color: #1d4ed8;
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

/* 오른쪽 메타 + 화살표 */
.row-right {
  display: flex;
  align-items: center;
  gap: 10px;
}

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

.meta-block .meta-value.subtle {
  color: #9ca3af;
}

.row-chevron {
  font-size: 1.1rem;
  color: #cbd5f5;
  align-self: center;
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
  padding: 64px 16px 40px;
}

.empty-icon {
  width: 40px;
  height: 40px;
  border-radius: 999px;
  margin: 0 auto 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 0.78rem;
  font-weight: 600;
  color: #2563eb;
  background: #e0ebff;
}

.empty-state h3 {
  font-size: 1.02rem;
  margin-bottom: 8px;
}

.empty-state p {
  font-size: 0.86rem;
  color: #6b7280;
  margin-bottom: 16px;
}

.empty-hint {
  margin-top: 8px;
  font-size: 0.76rem;
  color: #9ca3af;
}

.hint-pill {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 2px 8px;
  border-radius: 999px;
  background: #f3f4f6;
  margin-left: 4px;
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

  .hero-right {
    align-items: flex-start;
  }

  .project-row {
    flex-direction: column;
    align-items: flex-start;
  }

  .row-right {
    width: 100%;
    justify-content: space-between;
  }

  .row-meta {
    align-items: flex-start;
    min-width: auto;
  }

  .row-chevron {
    font-size: 1.3rem;
  }
}
</style>
