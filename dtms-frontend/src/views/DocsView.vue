<!-- src/views/DocsView.vue -->
<template>
  <div class="page">
    <AppHeader />

    <main class="page-main">
      <div class="page-header">
        <h1 class="page-title">Docs</h1>
      </div>

      <div class="docs-layout">

        <!-- ── 사이드바 ── -->
        <nav class="settings-nav">
          <ul class="nav-list">
            <li
              v-for="tag in tags"
              :key="tag.value"
              class="nav-item"
              :class="{ active: filterTag === tag.value }"
              @click="filterTag = tag.value as any"
            >
              <span class="nav-icon" v-html="tag.icon" />
              <span class="nav-label">{{ tag.label }}</span>
              <span class="nav-count" :class="{ active: filterTag === tag.value }">
                {{ countByTag(tag.value) }}
              </span>
            </li>
          </ul>
        </nav>

        <!-- ── 콘텐츠 영역 ── -->
        <div class="docs-content">

          <!-- 상단: 제목 + 검색 -->
          <div class="content-header">
            <h2 class="content-title">{{ currentTagLabel }}</h2>
            <div class="search-wrap">
              <svg class="search-icon" viewBox="0 0 20 20" fill="none">
                <circle cx="8.5" cy="8.5" r="5.5" stroke="#6b7280" stroke-width="1.5" />
                <path d="M13 13l3.5 3.5" stroke="#6b7280" stroke-width="1.5" stroke-linecap="round" />
              </svg>
              <input
                v-model="searchQuery"
                class="search-input"
                type="text"
                placeholder="Search docs..."
              />
            </div>
          </div>

          <!-- 로딩 -->
          <div v-if="isLoading" class="loading-wrap">
            <div class="spinner" />
            <p class="loading-text">Loading docs...</p>
          </div>

          <!-- 문서 그리드 -->
          <div v-else-if="filteredDocs.length" class="docs-grid">
            <article
              v-for="doc in filteredDocs"
              :key="doc.id"
              class="doc-card"
              :data-tag="doc.tag"
            >
              <div class="card-header">
                <span class="cat-tag" :data-tag="doc.tag">{{ doc.category }}</span>
                <span v-if="doc.isNew" class="new-badge">NEW</span>
              </div>
              <div class="card-body">
                <h2 class="card-title">{{ doc.title }}</h2>
                <p class="card-desc">{{ doc.description }}</p>
              </div>
              <div class="card-footer">
                <span class="footer-meta">{{ doc.readMinutes }} min read</span>
                <span class="footer-meta">Updated {{ formatDate(doc.updatedAt) }}</span>
              </div>
            </article>
          </div>

          <!-- 빈 상태 -->
          <div v-else class="empty-state">
            <div class="empty-icon">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                <path d="M12 6.042A8.967 8.967 0 006 3.75c-1.052 0-2.062.18-3 .512v14.25A8.987 8.987 0 016 18c2.305 0 4.408.867 6 2.292m0-14.25a8.966 8.966 0 016-2.292c1.052 0 2.062.18 3 .512v14.25A8.987 8.987 0 0018 18a8.967 8.967 0 00-6 2.292m0-14.25v14.25" />
              </svg>
            </div>
            <p class="empty-title">No docs found</p>
            <p class="empty-sub">Try a different keyword or category</p>
          </div>

        </div>
      </div>
    </main>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from "vue";
import AppHeader from "../components/AppHeader.vue";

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
const searchQuery = ref("");
const filterTag = ref<"all" | DocItem["tag"]>("all");
const isLoading = ref(true);

const tags: { value: "all" | DocItem["tag"]; label: string; icon: string }[] = [
  {
    value: "all",
    label: "All Docs",
    icon: `<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5"><rect x="1" y="1" width="6" height="6" rx="1"/><rect x="9" y="1" width="6" height="6" rx="1"/><rect x="1" y="9" width="6" height="6" rx="1"/><rect x="9" y="9" width="6" height="6" rx="1"/></svg>`,
  },
  {
    value: "getting-started",
    label: "시작하기",
    icon: `<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M8 2l1.5 3 3.5.5-2.5 2.5.5 3.5L8 10l-3 1.5.5-3.5L3 5.5 6.5 5 8 2z"/></svg>`,
  },
  {
    value: "migration",
    label: "마이그레이션",
    icon: `<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M2 8h12M10 4l4 4-4 4" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
  },
  {
    value: "guideline",
    label: "운영 가이드",
    icon: `<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M4 2h8a1 1 0 011 1v10a1 1 0 01-1 1H4a1 1 0 01-1-1V3a1 1 0 011-1z"/><path d="M5.5 6h5M5.5 9h3" stroke-linecap="round"/></svg>`,
  },
  {
    value: "security",
    label: "보안/권한",
    icon: `<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M8 2L3 4.5v4C3 11.5 5.5 14 8 14s5-2.5 5-5.5v-4L8 2z"/></svg>`,
  },
];

const currentTagLabel = computed(
  () => tags.find((t) => t.value === filterTag.value)?.label ?? "All Docs"
);

const countByTag = (tagValue: string) => {
  if (tagValue === "all") return docs.value.length;
  return docs.value.filter((d) => d.tag === tagValue).length;
};

const filteredDocs = computed(() => {
  const q = searchQuery.value.trim().toLowerCase();
  return docs.value.filter((doc) => {
    const byTag = filterTag.value === "all" || doc.tag === filterTag.value;
    const byKeyword =
      !q ||
      doc.title.toLowerCase().includes(q) ||
      doc.description.toLowerCase().includes(q);
    return byTag && byKeyword;
  });
});

const loadDocs = () => {
  isLoading.value = true;

  // TODO: 실제 API 연동
  docs.value = [
    {
      id: 1,
      title: "MOEUM 빠른 시작: 첫 프로젝트 & 워크스페이스 생성",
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

const formatDate = (value: string) => {
  if (!value) return "-";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return value;
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
};

onMounted(loadDocs);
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
  margin-bottom: 28px;
}

.page-title {
  margin: 0;
  font-size: 1.5rem;
  font-weight: 600;
  letter-spacing: -0.03em;
  color: #0f172a;
}

/* ── 2단 레이아웃 ────────────────────────────────────────── */
.docs-layout {
  display: grid;
  grid-template-columns: 220px 1fr;
  gap: 24px;
  align-items: start;
}

/* ── 사이드바 ───────────────────────────────────────────── */
.settings-nav {
  position: sticky;
  top: 80px;
}


.nav-list {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.nav-item {
  display: flex;
  align-items: center;
  gap: 9px;
  padding: 8px 10px;
  border-radius: 6px;
  border-left: 2px solid transparent;
  cursor: pointer;
  font-size: 0.84rem;
  color: #4b5563;
  transition: background 0.1s ease, color 0.1s ease, border-color 0.1s ease;
  user-select: none;
}

.nav-item:hover {
  background: #f3f4f6;
  color: #111827;
}

.nav-item.active {
  background: #eff6ff;
  color: #2563eb;
  font-weight: 600;
  border-left-color: #2563eb;
}

.nav-icon {
  width: 15px;
  height: 15px;
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: center;
}

.nav-icon :deep(svg) {
  width: 100%;
  height: 100%;
}

.nav-label {
  flex: 1;
}

.nav-count {
  font-size: 0.72rem;
  color: #9ca3af;
  background: #f3f4f6;
  padding: 1px 6px;
  border-radius: 999px;
  min-width: 20px;
  text-align: center;
}

.nav-count.active {
  background: #dbeafe;
  color: #2563eb;
}

/* ── 콘텐츠 영역 ─────────────────────────────────────────── */
.docs-content {
  min-width: 0;
}

/* ── 콘텐츠 헤더 ────────────────────────────────────────── */
.content-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.content-title {
  margin: 0;
  font-size: 1rem;
  font-weight: 600;
  letter-spacing: -0.02em;
  color: #0f172a;
}

.search-wrap {
  position: relative;
}

.search-icon {
  position: absolute;
  left: 10px;
  top: 50%;
  transform: translateY(-50%);
  width: 15px;
  height: 15px;
  pointer-events: none;
}

.search-input {
  padding: 7px 12px 7px 32px;
  border-radius: 6px;
  border: 1px solid #d1d5db;
  background: #ffffff;
  color: #0f172a;
  font-size: 0.82rem;
  outline: none;
  width: 220px;
  transition: border-color 0.12s ease;
}

.search-input::placeholder {
  color: #9ca3af;
}

.search-input:focus {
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
  width: 28px;
  height: 28px;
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
  font-size: 0.84rem;
  color: #6b7280;
}

/* ── 문서 그리드 ────────────────────────────────────────── */
.docs-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 14px;
}

/* ── 문서 카드 ──────────────────────────────────────────── */
.doc-card {
  background: #ffffff;
  border: 1px solid rgba(148, 163, 184, 0.24);
  border-radius: 10px;
  padding: 16px;
  display: flex;
  flex-direction: column;
  gap: 0;
  cursor: pointer;
  transition: border-color 0.12s ease, box-shadow 0.12s ease, transform 0.06s ease;
  border-left-width: 3px;
}

.doc-card:hover {
  box-shadow: 0 8px 20px rgba(15, 23, 42, 0.08);
  transform: translateY(-2px);
}

.doc-card:active {
  transform: translateY(0);
}

.doc-card[data-tag="getting-started"] { border-left-color: #16a34a; }
.doc-card[data-tag="migration"]       { border-left-color: #d97706; }
.doc-card[data-tag="guideline"]       { border-left-color: #2563eb; }
.doc-card[data-tag="security"]        { border-left-color: #dc2626; }

.card-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 10px;
}

.cat-tag {
  padding: 2px 8px;
  border-radius: 4px;
  font-size: 0.7rem;
  font-weight: 600;
  letter-spacing: 0.02em;
}

.doc-card[data-tag="getting-started"] .cat-tag { background: rgba(22, 163, 74, 0.1);  color: #16a34a; }
.doc-card[data-tag="migration"]       .cat-tag { background: rgba(217, 119, 6, 0.1);  color: #d97706; }
.doc-card[data-tag="guideline"]       .cat-tag { background: rgba(37, 99, 235, 0.1);  color: #2563eb; }
.doc-card[data-tag="security"]        .cat-tag { background: rgba(220, 38, 38, 0.1);  color: #dc2626; }

.new-badge {
  font-size: 0.68rem;
  font-weight: 700;
  letter-spacing: 0.06em;
  background: #fef9c3;
  color: #92400e;
  border: 1px solid #fde68a;
  padding: 1px 6px;
  border-radius: 4px;
}

.card-body {
  flex: 1;
  margin-bottom: 12px;
}

.card-title {
  margin: 0 0 6px;
  font-size: 0.92rem;
  font-weight: 600;
  letter-spacing: -0.02em;
  color: #111827;
  line-height: 1.4;
}

.card-desc {
  margin: 0;
  font-size: 0.78rem;
  color: #6b7280;
  line-height: 1.6;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.card-footer {
  display: flex;
  justify-content: space-between;
  padding-top: 10px;
  border-top: 1px solid #f3f4f6;
  font-size: 0.72rem;
  color: #9ca3af;
}

/* ── 빈 상태 ────────────────────────────────────────────── */
.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  padding: 80px 0;
  text-align: center;
}

.empty-icon {
  width: 44px;
  height: 44px;
  color: #4b5563;
  margin-bottom: 4px;
}

.empty-icon svg {
  width: 100%;
  height: 100%;
}

.empty-title {
  margin: 0;
  font-size: 0.96rem;
  font-weight: 600;
  color: #111827;
}

.empty-sub {
  margin: 0;
  font-size: 0.82rem;
  color: #6b7280;
}

/* ── 반응형 ─────────────────────────────────────────────── */
@media (max-width: 768px) {
  .docs-layout {
    grid-template-columns: 1fr;
  }

  .settings-nav {
    position: static;
  }

  .nav-list {
    flex-direction: row;
    flex-wrap: wrap;
    gap: 4px;
  }

  .nav-item {
    padding: 6px 10px;
    font-size: 0.8rem;
  }

  .nav-count {
    display: none;
  }
}

@media (max-width: 640px) {
  .page-main {
    padding-inline: 16px;
  }

  .docs-grid {
    grid-template-columns: 1fr;
  }

  .content-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 12px;
  }

  .search-input {
    width: 100%;
  }
}
</style>
