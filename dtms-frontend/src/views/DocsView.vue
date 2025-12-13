<!-- src/views/DocsView.vue -->
<template>
  <div class="page">
    <AppHeader />

    <main class="page-main">
      <section class="page-hero">
        <div class="hero-left">
          <div class="hero-badge">DOCS</div>
          <h1 class="hero-title">DB 스키마와 마이그레이션을 위한 팀 플레이북</h1>
          <p class="hero-subtitle">
            프로젝트 온보딩부터 환경별 스키마 관리, 마이그레이션 전략까지
            DTMS 사용 가이드를 문서로 정리했습니다.
          </p>
        </div>

        <div class="hero-right">
          <button class="primary-btn" @click="filterTag = 'all'">
            전체 문서 보기
          </button>
        </div>
      </section>

      <section class="page-meta">
        <div class="meta-left">
          <span class="meta-label">문서 필터</span>
          <div class="chip-row">
            <button
              v-for="tag in tags"
              :key="tag.value"
              class="chip-filter"
              :class="{ 'is-active': filterTag === tag.value }"
              @click="filterTag = tag.value as any"
            >
              {{ tag.label }}
            </button>
          </div>
        </div>
        <div class="meta-right meta-right-docs">
          <input
            v-model="search"
            class="search-input"
            placeholder="문서 제목, 키워드 검색"
          />
        </div>
      </section>

      <!-- ✅ 문서 리스트 영역 -->
      <section class="docs-section">
        <!-- 로딩 상태 -->
        <div v-if="isLoading" class="loading-state">
          <div class="loading-spinner"></div>
          <p class="loading-title">문서를 불러오는 중입니다</p>
          <p class="loading-sub">
            실제 API 연동 후에는 이 구간에서 최신 DTMS 가이드를 가져옵니다.
          </p>
        </div>

        <!-- 로딩 완료 후 -->
        <template v-else>
          <div v-if="filteredDocs.length" class="docs-grid">
            <article
              v-for="doc in filteredDocs"
              :key="doc.id"
              class="doc-card"
            >
              <div class="doc-card-header">
                <span class="doc-tag">{{ doc.category }}</span>
                <span class="doc-badge" v-if="doc.isNew">NEW</span>
              </div>

              <h2 class="doc-title">{{ doc.title }}</h2>
              <p class="doc-desc">{{ doc.description }}</p>

              <div class="doc-meta-row">
                <span class="doc-meta">
                  예상 읽기 시간 {{ doc.readMinutes }}분
                </span>
                <span class="doc-meta">
                  마지막 수정 {{ formatDate(doc.updatedAt) }}
                </span>
              </div>

              <div class="doc-footer">
                <button class="doc-link-btn" type="button">
                  자세히 보기
                </button>
              </div>
            </article>
          </div>

          <!-- 빈 상태 -->
          <div v-else class="empty-state docs-empty">
            <div class="empty-icon">📚</div>
            <h3>조건에 맞는 문서가 없습니다.</h3>
            <p>
              필터를 조정하거나 검색어를 변경해 보세요.<br />
              팀에서 자주 사용하는 가이드를 먼저 정리해 두면 온보딩이 훨씬 쉬워집니다.
            </p>
          </div>
        </template>
      </section>
    </main>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from "vue";
import { useRouter } from "vue-router";
import AppHeader from "../components/AppHeader.vue";

const router = useRouter();

interface DocItem {
  id: number;
  title: string;
  description: string;
  category: string;
  tag: "getting-started" | "migration" | "guideline" | "security";
  readMinutes: number;
  updatedAt: string;
  isNew?: boolean;
}

const docs = ref<DocItem[]>([]);
const search = ref("");
const filterTag = ref<"all" | DocItem["tag"]>("all");
const isLoading = ref(true);

const tags: { value: "all" | DocItem["tag"]; label: string }[] = [
  { value: "all", label: "전체" },
  { value: "getting-started", label: "시작하기" },
  { value: "migration", label: "마이그레이션" },
  { value: "guideline", label: "운영 가이드" },
  { value: "security", label: "보안/권한" },
];

const loadDocs = () => {
  isLoading.value = true;

  // TODO: 실제 API 연동으로 교체
  docs.value = [
    {
      id: 1,
      title: "DTMS 빠른 시작: 첫 프로젝트 & 워크스페이스 생성",
      description:
        "신규 팀원이 10분 안에 프로젝트를 생성하고 DB 스키마를 등록할 수 있도록 돕는 온보딩 가이드입니다.",
      category: "시작하기",
      tag: "getting-started",
      readMinutes: 8,
      updatedAt: "2025-11-30",
      isNew: true,
    },
    {
      id: 2,
      title: "운영/스테이징/개발 환경별 스키마 전략",
      description:
        "환경별로 스키마를 어떻게 분리/관리할지, 브랜치 전략과 함께 정리된 베스트 프랙티스입니다.",
      category: "운영 가이드",
      tag: "guideline",
      readMinutes: 12,
      updatedAt: "2025-11-29",
    },
    {
      id: 3,
      title: "DB 마이그레이션 플로우: Diff → 리뷰 → 배포",
      description:
        "DDL 변경 사항을 안전하게 배포하기 위한 리뷰 플로우, 승인 정책, 롤백 전략을 다룹니다.",
      category: "마이그레이션",
      tag: "migration",
      readMinutes: 15,
      updatedAt: "2025-11-28",
    },
    {
      id: 4,
      title: "권한/역할 설계: DBA, Developer, Viewer",
      description:
        "워크스페이스 권한 설계, 프로젝트 단위 접근 제어, 감사 로그 활용 방법을 포함한 보안 가이드입니다.",
      category: "보안/권한",
      tag: "security",
      readMinutes: 10,
      updatedAt: "2025-11-27",
    },
  ];

  isLoading.value = false;
};

const filteredDocs = computed(() => {
  const keyword = search.value.trim().toLowerCase();
  return docs.value.filter((doc) => {
    const byTag = filterTag.value === "all" || doc.tag === filterTag.value;
    const byKeyword =
      !keyword ||
      doc.title.toLowerCase().includes(keyword) ||
      doc.description.toLowerCase().includes(keyword);
    return byTag && byKeyword;
  });
});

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

// (필요하면 사용할 네비게이션 헬퍼들)
const goProjects = () => router.push({ name: "projectList" });
const goWorkspaces = () => router.push({ name: "workspaceList" });
const goSettings = () => router.push({ name: "settings" });

onMounted(loadDocs);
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
  max-width: 520px;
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
  align-items: flex-start;
  margin-bottom: 16px;
  font-size: 0.8rem;
  color: #6b7280;
}

.meta-left {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.meta-label {
  color: #9ca3af;
}

.chip-row {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.chip-filter {
  border-radius: 999px;
  border: 1px solid #e5e7eb;
  padding: 4px 10px;
  font-size: 0.78rem;
  background: #ffffff;
  cursor: pointer;
  color: #4b5563;
}

.chip-filter.is-active {
  background: #e5edff;
  border-color: #c7d2fe;
  color: #1d4ed8;
  font-weight: 500;
}

.meta-right-docs {
  display: flex;
  align-items: center;
}

.search-input {
  border-radius: 999px;
  border: 1px solid #d1d5db;
  padding: 6px 12px;
  font-size: 0.78rem;
  background: #ffffff;
  min-width: 220px;
}

/* ===== 로딩 상태 ===== */
.docs-section {
  margin-top: 8px;
}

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

/* ===== 문서 그리드 ===== */
.docs-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
}

.doc-card {
  background: #ffffff;
  border-radius: 14px;
  border: 1px solid #e5e7eb;
  padding: 14px 14px 12px;
  display: flex;
  flex-direction: column;
  gap: 6px;
  box-shadow: 0 6px 14px rgba(15, 23, 42, 0.04);
}

.doc-card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.doc-tag {
  font-size: 0.72rem;
  color: #4b5563;
  background: #f3f4f6;
  padding: 2px 8px;
  border-radius: 999px;
}

.doc-badge {
  font-size: 0.7rem;
  font-weight: 600;
  color: #b91c1c;
  background: #fee2e2;
  padding: 2px 8px;
  border-radius: 999px;
}

.doc-title {
  margin: 0;
  font-size: 0.94rem;
  font-weight: 600;
  letter-spacing: -0.02em;
}

.doc-desc {
  margin: 0;
  font-size: 0.8rem;
  color: #6b7280;
  line-height: 1.6;
}

.doc-meta-row {
  display: flex;
  justify-content: space-between;
  font-size: 0.74rem;
  color: #9ca3af;
}

.doc-footer {
  display: flex;
  justify-content: flex-end;
}

.doc-link-btn {
  border: none;
  background: transparent;
  font-size: 0.78rem;
  color: #1d4ed8;
  cursor: pointer;
  padding: 0;
}

/* 빈 상태 */
.empty-state {
  text-align: center;
  padding: 60px 24px;
  border-radius: 16px;
  border: 1px dashed #e5e7eb;
  background: #f9fafb;
}

.docs-empty {
  margin-top: 8px;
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

/* 반응형 */
@media (max-width: 768px) {
  .page-main {
    padding-inline: 16px;
  }

  .page-hero {
    flex-direction: column;
    align-items: flex-start;
  }

  .page-meta {
    flex-direction: column;
    gap: 8px;
  }

  .docs-grid {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
