<!-- src/views/DocsView.vue -->
<template>
  <div class="page">
    <AppHeader />

    <main class="page-main">
      <div class="page-header">
        <h1 class="page-title">Docs</h1>
        <div class="page-header-right">
          <select
            v-if="workspaceStore.workspaces.length"
            v-model="selectedWorkspaceId"
            class="ws-select"
            @change="loadDocs"
          >
            <option v-for="ws in workspaceStore.workspaces" :key="ws.workspaceId" :value="ws.workspaceId">
              {{ ws.name }}
            </option>
          </select>
          <button v-if="selectedWorkspaceId" class="btn-create" @click="openCreateModal">
            + 문서 추가
          </button>
        </div>
      </div>

      <!-- 워크스페이스 없음 -->
      <div v-if="!workspaceStore.isLoading && !workspaceStore.workspaces.length" class="empty-state">
        <p class="empty-title">워크스페이스가 없습니다</p>
        <p class="empty-sub">먼저 워크스페이스를 생성하세요</p>
      </div>

      <div v-else class="docs-layout">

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

          <!-- 에러 배너 -->
          <div v-if="loadError" class="error-banner">
            <span>{{ loadError }}</span>
            <button class="retry-btn" @click="loadDocs">다시 시도</button>
          </div>

          <!-- 로딩 -->
          <div v-else-if="isLoading" class="loading-wrap">
            <div class="spinner" />
            <p class="loading-text">Loading docs...</p>
          </div>

          <!-- 문서 그리드 -->
          <div v-else-if="filteredDocs.length" class="docs-grid">
            <article
              v-for="doc in filteredDocs"
              :key="doc.docId"
              class="doc-card"
              :data-tag="doc.tag"
            >
              <div class="card-header">
                <span class="cat-tag" :data-tag="doc.tag">{{ tagCategory(doc.tag) }}</span>
                <span v-if="doc.isNew" class="new-badge">NEW</span>
                <div class="card-menu">
                  <button class="card-menu-btn" @click.stop="openEditModal(doc)" title="편집">
                    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5">
                      <path d="M11 2.5l2.5 2.5-7 7L4 13l.5-2.5 6.5-8z" stroke-linecap="round" stroke-linejoin="round" />
                    </svg>
                  </button>
                  <button class="card-menu-btn danger" @click.stop="handleDelete(doc)" title="삭제">
                    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5">
                      <path d="M3 4h10M6 4V2h4v2M5 4v9h6V4" stroke-linecap="round" stroke-linejoin="round" />
                    </svg>
                  </button>
                </div>
              </div>
              <div class="card-body">
                <h2 class="card-title">{{ doc.title }}</h2>
                <p class="card-desc">{{ doc.description }}</p>
              </div>
              <div class="card-footer">
                <span class="footer-meta">{{ doc.readTimeMinutes }} min read</span>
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
            <p class="empty-sub">
              {{ !selectedWorkspaceId ? '워크스페이스를 선택하세요' : 'Try a different keyword or category' }}
            </p>
          </div>

        </div>
      </div>
    </main>

    <!-- 문서 생성/편집 모달 -->
    <Teleport to="body">
      <Transition name="modal">
        <div v-if="showDocModal" class="modal-overlay" @click.self="closeDocModal">
          <div class="doc-modal">
            <div class="modal-header">
              <h3 class="modal-title">{{ editTarget ? '문서 편집' : '문서 추가' }}</h3>
              <button class="modal-close" @click="closeDocModal">✕</button>
            </div>
            <div class="modal-body">
              <div class="form-field">
                <label class="field-label">제목 <span class="required">*</span></label>
                <input v-model="docForm.title" class="field-input" placeholder="문서 제목" />
              </div>
              <div class="form-field">
                <label class="field-label">설명 <span class="required">*</span></label>
                <textarea v-model="docForm.description" class="field-input" rows="2" placeholder="문서에 대한 간략한 설명" />
              </div>
              <div class="form-field">
                <label class="field-label">카테고리</label>
                <div class="tag-pills">
                  <button
                    v-for="t in docTags"
                    :key="t.value"
                    class="tag-pill"
                    :class="{ active: docForm.tag === t.value }"
                    @click="docForm.tag = t.value"
                  >
                    {{ t.label }}
                  </button>
                </div>
              </div>
              <div class="form-field">
                <label class="field-label">내용</label>
                <textarea v-model="docForm.content" class="field-input content-field" rows="5" placeholder="마크다운 형식으로 작성하세요..." />
              </div>
              <div v-if="docFormError" class="inline-error">{{ docFormError }}</div>
            </div>
            <div class="modal-footer">
              <button class="btn-ghost" @click="closeDocModal">취소</button>
              <button
                class="btn-save"
                :disabled="isSaving || !docForm.title.trim()"
                @click="saveDoc"
              >
                <span v-if="isSaving" class="mini-spinner" />
                <span v-else>{{ editTarget ? '저장' : '추가' }}</span>
              </button>
            </div>
          </div>
        </div>
      </Transition>
    </Teleport>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref, watch } from "vue";
import AppHeader from "../components/AppHeader.vue";
import { useWorkspaceStore } from "../stores/workspace";
import {
  fetchDocs,
  createDoc,
  updateDoc,
  deleteDoc,
  type Doc,
  type DocTag,
  type CreateDocPayload,
} from "../api/dtmsApi";

const workspaceStore = useWorkspaceStore();

const docs = ref<Doc[]>([]);
const searchQuery = ref("");
const filterTag = ref<"all" | DocTag>("all");
const isLoading = ref(false);
const loadError = ref<string | null>(null);
const selectedWorkspaceId = ref<number | null>(null);

const tags: { value: "all" | DocTag; label: string; icon: string }[] = [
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

const docTags: { value: DocTag; label: string }[] = [
  { value: "getting-started", label: "시작하기" },
  { value: "migration", label: "마이그레이션" },
  { value: "guideline", label: "운영 가이드" },
  { value: "security", label: "보안/권한" },
];

const tagCategory = (tag: DocTag) => {
  return docTags.find((t) => t.value === tag)?.label ?? tag;
};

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

async function loadDocs() {
  if (!selectedWorkspaceId.value) return;
  isLoading.value = true;
  loadError.value = null;
  try {
    docs.value = await fetchDocs(selectedWorkspaceId.value);
  } catch (e: any) {
    loadError.value = e.response?.data?.message ?? "문서를 불러오지 못했습니다.";
  } finally {
    isLoading.value = false;
  }
}

// ── 문서 CRUD ─────────────────────────────────────────────────
const showDocModal = ref(false);
const editTarget = ref<Doc | null>(null);
const isSaving = ref(false);
const docFormError = ref("");

const docForm = ref<{ title: string; description: string; tag: DocTag; content: string }>({
  title: "",
  description: "",
  tag: "getting-started",
  content: "",
});

function openCreateModal() {
  editTarget.value = null;
  docForm.value = { title: "", description: "", tag: "getting-started", content: "" };
  docFormError.value = "";
  showDocModal.value = true;
}

function openEditModal(doc: Doc) {
  editTarget.value = doc;
  docForm.value = {
    title: doc.title,
    description: doc.description,
    tag: doc.tag,
    content: "",
  };
  docFormError.value = "";
  showDocModal.value = true;
}

function closeDocModal() {
  showDocModal.value = false;
}

async function saveDoc() {
  if (!selectedWorkspaceId.value || !docForm.value.title.trim()) return;
  isSaving.value = true;
  docFormError.value = "";
  try {
    if (editTarget.value) {
      const updated = await updateDoc(selectedWorkspaceId.value, editTarget.value.docId, {
        title: docForm.value.title,
        description: docForm.value.description,
        tag: docForm.value.tag,
        content: docForm.value.content,
      });
      const idx = docs.value.findIndex((d) => d.docId === editTarget.value!.docId);
      if (idx !== -1) docs.value.splice(idx, 1, updated);
    } else {
      const payload: CreateDocPayload = {
        title: docForm.value.title,
        description: docForm.value.description,
        tag: docForm.value.tag,
        content: docForm.value.content,
      };
      const created = await createDoc(selectedWorkspaceId.value, payload);
      docs.value.unshift(created);
    }
    closeDocModal();
  } catch (e: any) {
    docFormError.value = e.response?.data?.message ?? "저장에 실패했습니다.";
  } finally {
    isSaving.value = false;
  }
}

async function handleDelete(doc: Doc) {
  if (!selectedWorkspaceId.value) return;
  if (!confirm(`"${doc.title}" 문서를 삭제하시겠습니까?`)) return;
  try {
    await deleteDoc(selectedWorkspaceId.value, doc.docId);
    docs.value = docs.value.filter((d) => d.docId !== doc.docId);
  } catch (e: any) {
    alert(e.response?.data?.message ?? "삭제에 실패했습니다.");
  }
}

const formatDate = (value: string) => {
  if (!value) return "-";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return value;
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
};

watch(selectedWorkspaceId, () => {
  if (selectedWorkspaceId.value) loadDocs();
});

onMounted(async () => {
  await workspaceStore.loadWorkspaces();
  if (workspaceStore.workspaces.length) {
    selectedWorkspaceId.value = workspaceStore.workspaces[0]?.workspaceId ?? null;
    await loadDocs();
  }
});
</script>

<style scoped>
/* ── 기본 ───────────────────────────────────────────────────── */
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

/* ── 페이지 헤더 ────────────────────────────────────────────── */
.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 28px;
  gap: 12px;
}

.page-title {
  margin: 0;
  font-size: 1.5rem;
  font-weight: 600;
  letter-spacing: -0.03em;
  color: #0f172a;
}

.page-header-right {
  display: flex;
  align-items: center;
  gap: 10px;
}

.ws-select {
  padding: 7px 10px;
  border-radius: 6px;
  border: 1px solid #d1d5db;
  background: #ffffff;
  color: #111827;
  font-size: 0.82rem;
  outline: none;
  cursor: pointer;
  max-width: 220px;
  transition: border-color 0.12s ease;
}

.ws-select:focus {
  border-color: #2563eb;
}

.btn-create {
  padding: 7px 14px;
  border-radius: 6px;
  border: 1px solid #93c5fd;
  background: #eff6ff;
  color: #2563eb;
  font-size: 0.82rem;
  font-weight: 600;
  cursor: pointer;
  white-space: nowrap;
  transition: background 0.12s ease;
}

.btn-create:hover {
  background: #dbeafe;
}

/* ── 에러 배너 ── */
.error-banner {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  background: #fef2f2;
  border: 1px solid #fecaca;
  border-radius: 8px;
  padding: 10px 14px;
  margin-bottom: 16px;
  font-size: 0.84rem;
  color: #b91c1c;
}

.retry-btn {
  border: 1px solid #f87171;
  background: transparent;
  color: #b91c1c;
  padding: 4px 10px;
  border-radius: 6px;
  font-size: 0.78rem;
  cursor: pointer;
  white-space: nowrap;
}

.retry-btn:hover {
  background: #fee2e2;
}

/* ── 2단 레이아웃 ────────────────────────────────────────────── */
.docs-layout {
  display: grid;
  grid-template-columns: 220px 1fr;
  gap: 24px;
  align-items: start;
}

/* ── 사이드바 ───────────────────────────────────────────────── */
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

/* ── 콘텐츠 영역 ─────────────────────────────────────────────── */
.docs-content {
  min-width: 0;
}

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

/* ── 로딩 ───────────────────────────────────────────────────── */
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

/* ── 문서 그리드 ────────────────────────────────────────────── */
.docs-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 14px;
}

/* ── 문서 카드 ──────────────────────────────────────────────── */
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
  gap: 8px;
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

.card-menu {
  margin-left: auto;
  display: flex;
  gap: 4px;
  opacity: 0;
  transition: opacity 0.12s ease;
}

.doc-card:hover .card-menu {
  opacity: 1;
}

.card-menu-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 24px;
  height: 24px;
  border-radius: 4px;
  border: none;
  background: transparent;
  color: #6b7280;
  cursor: pointer;
  transition: background 0.1s ease, color 0.1s ease;
}

.card-menu-btn:hover {
  background: #f3f4f6;
  color: #374151;
}

.card-menu-btn.danger:hover {
  background: #fee2e2;
  color: #dc2626;
}

.card-menu-btn svg {
  width: 13px;
  height: 13px;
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

/* ── 빈 상태 ────────────────────────────────────────────────── */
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

/* ── 모달 ────────────────────────────────────────────────────── */
.modal-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.35);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 100;
  padding: 16px;
}

.doc-modal {
  background: #ffffff;
  border-radius: 12px;
  width: 100%;
  max-width: 520px;
  max-height: 90vh;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  box-shadow: 0 20px 40px rgba(0, 0, 0, 0.15);
}

.modal-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px 20px;
  border-bottom: 1px solid #f3f4f6;
}

.modal-title {
  margin: 0;
  font-size: 1rem;
  font-weight: 600;
  color: #0f172a;
}

.modal-close {
  border: none;
  background: transparent;
  color: #9ca3af;
  font-size: 1rem;
  cursor: pointer;
  padding: 2px 6px;
  border-radius: 4px;
  transition: color 0.12s ease, background 0.12s ease;
}

.modal-close:hover {
  color: #374151;
  background: #f3f4f6;
}

.modal-body {
  padding: 16px 20px;
  overflow-y: auto;
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.modal-footer {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
  padding: 12px 20px;
  border-top: 1px solid #f3f4f6;
}

.form-field {
  display: flex;
  flex-direction: column;
  gap: 5px;
}

.field-label {
  font-size: 0.8rem;
  font-weight: 600;
  color: #374151;
}

.required {
  color: #ef4444;
}

.field-input {
  border-radius: 6px;
  border: 1px solid #d1d5db;
  padding: 8px 10px;
  font-size: 0.84rem;
  color: #0f172a;
  background: #ffffff;
  outline: none;
  font-family: inherit;
  transition: border-color 0.12s ease, box-shadow 0.12s ease;
  resize: vertical;
  width: 100%;
  box-sizing: border-box;
}

.field-input:focus {
  border-color: #2563eb;
  box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.1);
}

.content-field {
  font-family: "Fira Code", "Cascadia Code", monospace;
  font-size: 0.8rem;
}

.tag-pills {
  display: flex;
  gap: 6px;
  flex-wrap: wrap;
}

.tag-pill {
  padding: 5px 12px;
  border-radius: 6px;
  border: 1px solid #d1d5db;
  background: #ffffff;
  font-size: 0.78rem;
  cursor: pointer;
  color: #4b5563;
  transition: all 0.12s ease;
}

.tag-pill:hover {
  border-color: #2563eb;
  color: #2563eb;
}

.tag-pill.active {
  background: #eff6ff;
  border-color: #2563eb;
  color: #2563eb;
  font-weight: 600;
}

.inline-error {
  font-size: 0.78rem;
  color: #dc2626;
  padding: 6px 10px;
  background: #fef2f2;
  border: 1px solid #fecaca;
  border-radius: 6px;
}

.btn-ghost {
  border-radius: 8px;
  border: 1px solid #e5e7eb;
  background: transparent;
  padding: 8px 16px;
  font-size: 0.84rem;
  cursor: pointer;
  color: #6b7280;
  transition: all 0.12s ease;
}

.btn-ghost:hover {
  border-color: #d1d5db;
  color: #374151;
}

.btn-save {
  border-radius: 8px;
  border: none;
  background: #1d4ed8;
  padding: 8px 18px;
  font-size: 0.84rem;
  font-weight: 600;
  cursor: pointer;
  color: #ffffff;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  transition: background 0.12s ease;
}

.btn-save:hover:not(:disabled) {
  background: #1e40af;
}

.btn-save:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.mini-spinner {
  display: inline-block;
  width: 12px;
  height: 12px;
  border-radius: 50%;
  border: 2px solid rgba(255, 255, 255, 0.3);
  border-top-color: #ffffff;
  animation: spin 0.7s linear infinite;
  flex-shrink: 0;
}

.modal-enter-active,
.modal-leave-active {
  transition: opacity 0.15s ease;
}

.modal-enter-from,
.modal-leave-to {
  opacity: 0;
}

/* ── 반응형 ─────────────────────────────────────────────────── */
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

  .page-header {
    flex-direction: column;
    align-items: flex-start;
  }
}
</style>
