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

      <!-- 에러 배너 -->
      <div v-if="loadError" class="error-banner">
        <span>{{ loadError }}</span>
        <button class="retry-btn" @click="loadProject">다시 시도</button>
      </div>

      <!-- 로딩 -->
      <div v-if="isLoading" class="loading-wrap">
        <div class="spinner" />
        <p class="loading-text">프로젝트 정보를 불러오는 중...</p>
      </div>

      <template v-else-if="project">
        <!-- 페이지 헤더 -->
        <div class="page-header">
          <div class="header-left">
            <h1 class="page-title">{{ project.name }}</h1>
            <p class="page-desc">{{ project.description || '프로젝트 설명이 없습니다.' }}</p>
            <div class="tag-row">
              <span
                class="db-tag"
                :class="project.dbConnection.dbType === 'MYSQL' ? 'db-mysql' : 'db-pg'"
              >{{ project.dbConnection.dbType }}</span>
            </div>
          </div>

          <div class="meta-card">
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
            <div class="test-conn-row">
              <button
                class="btn-test"
                :class="connStatus"
                :disabled="isTesting"
                @click="runTestConnection"
              >
                <span v-if="isTesting" class="mini-spinner" />
                <template v-else>
                  <span v-if="connStatus === 'ok'">✓ 연결됨</span>
                  <span v-else-if="connStatus === 'fail'">✗ 연결 실패</span>
                  <span v-else>DB 연결 테스트</span>
                </template>
              </button>
              <span v-if="connLatency !== null && connStatus === 'ok'" class="conn-latency">{{ connLatency }}ms</span>
            </div>
          </div>
        </div>

        <!-- 탭 바 -->
        <div class="tab-bar">
          <button
            class="tab-btn"
            :class="{ active: activeTab === 'erd' }"
            @click="activeTab = 'erd'"
          >
            <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5">
              <rect x="1" y="3" width="5" height="4" rx="1" />
              <rect x="1" y="9" width="5" height="4" rx="1" />
              <rect x="8" y="5" width="7" height="6" rx="1" />
              <path d="M6 5h2M6 11h2" stroke-linecap="round" />
            </svg>
            ERD 설계
          </button>
          <button
            class="tab-btn"
            :class="{ active: activeTab === 'migrations' }"
            @click="activeTab = 'migrations'"
          >
            <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5">
              <path d="M2 8h12M10 4l4 4-4 4" stroke-linecap="round" stroke-linejoin="round" />
            </svg>
            Migration 이력
          </button>
        </div>

        <!-- ERD 탭 -->
        <section v-show="activeTab === 'erd'" class="erd-section">
          <div class="section-header">
            <div>
              <h2 class="section-title">ERD 설계</h2>
              <p class="section-sub">테이블을 드래그해서 위치를 조정하고, 컬럼과 관계를 편집할 수 있습니다.</p>
            </div>
            <div class="section-actions">
              <button class="btn-secondary" :disabled="isSaving" @click="saveErd">
                <span v-if="isSaving" class="mini-spinner" />
                <span v-else>ERD 저장</span>
              </button>
              <button class="btn-secondary" :disabled="isPreviewLoading" @click="openDdlPreview">
                <span v-if="isPreviewLoading" class="mini-spinner" />
                <span v-else>DDL 미리보기</span>
              </button>
              <button class="btn-primary" @click="openMigrationModal">Migration 생성</button>
            </div>
          </div>

          <!-- 저장 피드백 토스트 -->
          <Transition name="toast">
            <div v-if="toastMessage" class="save-toast" :class="toastType">{{ toastMessage }}</div>
          </Transition>

          <div class="erd-card">
            <ERDCanvas v-model:erd="erd" />
          </div>
        </section>

        <!-- Migration 이력 탭 -->
        <section v-show="activeTab === 'migrations'" class="migrations-section">
          <div class="section-header">
            <div>
              <h2 class="section-title">Migration 이력</h2>
              <p class="section-sub">생성된 Migration 스크립트를 검토하고 승인 및 적용할 수 있습니다.</p>
            </div>
            <div class="section-actions">
              <button class="btn-primary" @click="openMigrationModal">Migration 생성</button>
            </div>
          </div>
          <MigrationPanel
            ref="migrationPanelRef"
            :project-id="projectId"
            @toast="showToast"
          />
        </section>
      </template>
    </main>

    <!-- DDL 미리보기 모달 -->
    <Teleport to="body">
      <Transition name="modal">
        <div v-if="showDdlModal" class="modal-overlay" @click.self="showDdlModal = false">
          <div class="ddl-modal">
            <div class="modal-header">
              <h3 class="modal-title">DDL 미리보기</h3>
              <div class="modal-header-actions">
                <button class="btn-copy" @click="copyDdl">{{ copied ? '복사됨!' : '복사' }}</button>
                <button class="modal-close" @click="showDdlModal = false">✕</button>
              </div>
            </div>
            <pre class="sql-preview">{{ ddlContent }}</pre>
          </div>
        </div>
      </Transition>
    </Teleport>

    <!-- Migration 생성 모달 -->
    <Teleport to="body">
      <Transition name="modal">
        <div v-if="showMigrationModal" class="modal-overlay" @click.self="closeMigrationModal">
          <div class="migration-modal">
            <div class="modal-header">
              <h3 class="modal-title">Migration 생성</h3>
              <button class="modal-close" @click="closeMigrationModal">✕</button>
            </div>
            <div class="modal-body">
              <template v-if="!migrationResult">
                <p class="modal-desc">현재 ERD와 실제 DB 구조의 차이를 계산하여 Migration 스크립트를 생성합니다.</p>
                <label class="field-label">설명 <span class="required">*</span></label>
                <textarea
                  v-model="migrationDescription"
                  class="field-textarea"
                  placeholder="예: users 테이블에 phone_number 컬럼 추가"
                  rows="3"
                  :disabled="isMigrating"
                />
                <div v-if="migrationError" class="inline-error">{{ migrationError }}</div>
              </template>
              <template v-else>
                <div class="mig-result">
                  <div class="mig-meta">
                    <span class="mig-badge status-pending">{{ migrationResult.status }}</span>
                    <span class="mig-badge" :class="`risk-${migrationResult.riskLevel.toLowerCase()}`">
                      위험도: {{ migrationResult.riskLevel }}
                    </span>
                  </div>
                  <label class="field-label" style="margin-top: 12px;">생성된 스크립트</label>
                  <pre class="sql-preview compact">{{ migrationResult.script }}</pre>
                  <div v-if="migrationResult.riskDetails?.length" class="risk-details">
                    <svg viewBox="0 0 16 16" fill="none" class="warn-icon">
                      <path d="M8 2L14 13H2L8 2Z" stroke="#f59e0b" stroke-width="1.5" stroke-linejoin="round"/>
                      <path d="M8 6v3M8 11v.5" stroke="#f59e0b" stroke-width="1.5" stroke-linecap="round"/>
                    </svg>
                    {{ migrationResult.riskDetails.join(', ') }}
                  </div>
                </div>
              </template>
            </div>
            <div class="modal-footer">
              <template v-if="!migrationResult">
                <button class="btn-ghost" @click="closeMigrationModal">취소</button>
                <button
                  class="btn-primary"
                  :disabled="isMigrating || !migrationDescription.trim()"
                  @click="runCreateMigration"
                >
                  <span v-if="isMigrating" class="mini-spinner white" />
                  <span v-else>생성</span>
                </button>
              </template>
              <template v-else>
                <button class="btn-secondary" @click="closeMigrationModal">닫기</button>
              </template>
            </div>
          </div>
        </div>
      </Transition>
    </Teleport>
  </div>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import ERDCanvas from '../components/ERDCanvas.vue';
import AppHeader from '../components/AppHeader.vue';
import MigrationPanel from '../components/MigrationPanel.vue';
import {
  fetchProject,
  updateErd,
  previewDdl,
  testConnection as apiTestConnection,
  createMigration,
  type ErdModel,
  type Project,
  type Migration,
} from '../api/dtmsApi';

const route = useRoute();
const router = useRouter();

const projectId = Number(route.params.id);

// ── 탭 ───────────────────────────────────────────────────────
type TabKey = 'erd' | 'migrations';
const activeTab = ref<TabKey>('erd');
const migrationPanelRef = ref<InstanceType<typeof MigrationPanel> | null>(null);

// ── 프로젝트 로드 ────────────────────────────────────────────
const project = ref<Project | null>(null);
const erd = ref<ErdModel>({ tables: [], relations: [] });
const isLoading = ref(false);
const loadError = ref<string | null>(null);

async function loadProject() {
  isLoading.value = true;
  loadError.value = null;
  try {
    const data = await fetchProject(projectId);
    project.value = data;
    if (data.erdJson) {
      erd.value = data.erdJson;
    }
  } catch (e: any) {
    loadError.value = e.response?.data?.message ?? '프로젝트를 불러오지 못했습니다.';
  } finally {
    isLoading.value = false;
  }
}

// ── 토스트 ───────────────────────────────────────────────────
const toastMessage = ref('');
const toastType = ref<'success' | 'error'>('success');
let toastTimer: ReturnType<typeof setTimeout> | null = null;

function showToast(msg: string, type: 'success' | 'error' = 'success') {
  if (toastTimer) clearTimeout(toastTimer);
  toastMessage.value = msg;
  toastType.value = type;
  toastTimer = setTimeout(() => {
    toastMessage.value = '';
  }, 3000);
}

// ── ERD 저장 ─────────────────────────────────────────────────
const isSaving = ref(false);

async function saveErd() {
  isSaving.value = true;
  try {
    await updateErd(projectId, erd.value, false);
    showToast('ERD가 저장되었습니다.');
  } catch (e: any) {
    showToast(e.response?.data?.message ?? 'ERD 저장에 실패했습니다.', 'error');
  } finally {
    isSaving.value = false;
  }
}

// ── DDL 미리보기 ─────────────────────────────────────────────
const isPreviewLoading = ref(false);
const showDdlModal = ref(false);
const ddlContent = ref('');
const copied = ref(false);

async function openDdlPreview() {
  isPreviewLoading.value = true;
  try {
    const result = await previewDdl(projectId, erd.value);
    ddlContent.value = result.ddl;
    showDdlModal.value = true;
  } catch (e: any) {
    showToast(e.response?.data?.message ?? 'DDL 미리보기 생성에 실패했습니다.', 'error');
  } finally {
    isPreviewLoading.value = false;
  }
}

async function copyDdl() {
  await navigator.clipboard.writeText(ddlContent.value);
  copied.value = true;
  setTimeout(() => {
    copied.value = false;
  }, 2000);
}

// ── DB 연결 테스트 ───────────────────────────────────────────
const isTesting = ref(false);
const connStatus = ref<'' | 'ok' | 'fail'>('');
const connLatency = ref<number | null>(null);

async function runTestConnection() {
  isTesting.value = true;
  connStatus.value = '';
  connLatency.value = null;
  try {
    const result = await apiTestConnection(projectId);
    connStatus.value = result.connected ? 'ok' : 'fail';
    connLatency.value = result.latencyMs ?? null;
    showToast(result.connected ? 'DB 연결에 성공했습니다.' : 'DB 연결에 실패했습니다.', result.connected ? 'success' : 'error');
  } catch {
    connStatus.value = 'fail';
    showToast('DB 연결 테스트 중 오류가 발생했습니다.', 'error');
  } finally {
    isTesting.value = false;
  }
}

// ── Migration 생성 ───────────────────────────────────────────
const showMigrationModal = ref(false);
const migrationDescription = ref('');
const isMigrating = ref(false);
const migrationError = ref('');
const migrationResult = ref<Migration | null>(null);

function openMigrationModal() {
  migrationDescription.value = '';
  migrationError.value = '';
  migrationResult.value = null;
  showMigrationModal.value = true;
}

function closeMigrationModal() {
  showMigrationModal.value = false;
}

async function runCreateMigration() {
  if (!migrationDescription.value.trim()) return;
  isMigrating.value = true;
  migrationError.value = '';
  try {
    migrationResult.value = await createMigration(projectId, migrationDescription.value.trim());
    // 생성 성공 시 Migration 이력 탭으로 이동하고 패널 새로고침
    activeTab.value = 'migrations';
    await migrationPanelRef.value?.load();
  } catch (e: any) {
    migrationError.value = e.response?.data?.message ?? 'Migration 생성에 실패했습니다.';
  } finally {
    isMigrating.value = false;
  }
}

// ── 네비게이션 ───────────────────────────────────────────────
function goBack() {
  router.push({ name: 'projectList' });
}

onMounted(loadProject);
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
  padding: 24px 24px 60px;
}

/* ── 뒤로가기 ───────────────────────────────────────────────── */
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

/* ── 에러 배너 ──────────────────────────────────────────────── */
.error-banner {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  background: #fef2f2;
  border: 1px solid #fecaca;
  border-radius: 8px;
  padding: 10px 14px;
  margin-bottom: 20px;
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

/* ── 페이지 헤더 ────────────────────────────────────────────── */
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

/* ── 태그 ───────────────────────────────────────────────────── */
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

/* ── DB 메타 카드 ────────────────────────────────────────────── */
.meta-card {
  background: #ffffff;
  border: 1px solid rgba(148, 163, 184, 0.24);
  border-radius: 10px;
  padding: 10px 14px;
  min-width: 240px;
  flex-shrink: 0;
}

.meta-card-title {
  margin: 0 0 6px;
  font-size: 0.72rem;
  font-weight: 600;
  color: #4b5563;
}

.meta-list {
  margin: 0;
}

.meta-row {
  display: flex;
  justify-content: space-between;
  gap: 12px;
  font-size: 0.74rem;
  padding: 3px 0;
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
  font-size: 0.72rem;
}

.dd-accent {
  color: #2563eb !important;
}

/* ── DB 연결 테스트 ─────────────────────────────────────────── */
.test-conn-row {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-top: 10px;
}

.btn-test {
  flex: 1;
  padding: 6px 10px;
  border-radius: 6px;
  font-size: 0.76rem;
  font-weight: 500;
  cursor: pointer;
  border: 1px solid #d1d5db;
  background: #f9fafb;
  color: #374151;
  transition: all 0.12s ease;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 4px;
}

.btn-test:hover:not(:disabled) {
  border-color: #2563eb;
  color: #2563eb;
  background: rgba(37, 99, 235, 0.04);
}

.btn-test:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.btn-test.ok {
  border-color: #16a34a;
  color: #16a34a;
  background: rgba(22, 163, 74, 0.06);
}

.btn-test.fail {
  border-color: #dc2626;
  color: #dc2626;
  background: rgba(220, 38, 38, 0.06);
}

.conn-latency {
  font-size: 0.72rem;
  color: #16a34a;
  font-family: "Fira Code", monospace;
  white-space: nowrap;
}

/* ── 탭 바 ──────────────────────────────────────────────────── */
.tab-bar {
  display: flex;
  gap: 2px;
  border-bottom: 1px solid #e5e7eb;
  margin-bottom: 20px;
}

.tab-btn {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 8px 16px;
  border: none;
  background: transparent;
  font-size: 0.84rem;
  font-weight: 500;
  color: #6b7280;
  cursor: pointer;
  border-bottom: 2px solid transparent;
  margin-bottom: -1px;
  transition: color 0.12s ease, border-color 0.12s ease;
}

.tab-btn svg {
  width: 14px;
  height: 14px;
}

.tab-btn:hover {
  color: #2563eb;
}

.tab-btn.active {
  color: #2563eb;
  font-weight: 600;
  border-bottom-color: #2563eb;
}

/* ── ERD 섹션 ───────────────────────────────────────────────── */
.migrations-section {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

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

/* ── 버튼 ───────────────────────────────────────────────────── */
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
  display: inline-flex;
  align-items: center;
  gap: 6px;
  transition: border-color 0.12s ease, background 0.12s ease, color 0.12s ease;
}

.btn-secondary:hover:not(:disabled) {
  border-color: #2563eb;
  color: #2563eb;
  background: rgba(37, 99, 235, 0.04);
}

.btn-secondary:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.btn-primary {
  border-radius: 999px;
  border: none;
  background: #1d4ed8;
  padding: 7px 16px;
  font-size: 0.78rem;
  font-weight: 600;
  cursor: pointer;
  color: #ffffff;
  white-space: nowrap;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  transition: background 0.12s ease;
}

.btn-primary:hover:not(:disabled) {
  background: #1e40af;
}

.btn-primary:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.btn-ghost {
  border-radius: 8px;
  border: 1px solid #e5e7eb;
  background: transparent;
  padding: 9px 18px;
  font-size: 0.84rem;
  font-weight: 500;
  cursor: pointer;
  color: #6b7280;
  transition: all 0.12s ease;
}

.btn-ghost:hover {
  border-color: #d1d5db;
  color: #374151;
}

/* ── 토스트 ─────────────────────────────────────────────────── */
.save-toast {
  padding: 8px 14px;
  border-radius: 8px;
  font-size: 0.82rem;
  font-weight: 500;
}

.save-toast.success {
  background: #f0fdf4;
  border: 1px solid #bbf7d0;
  color: #15803d;
}

.save-toast.error {
  background: #fef2f2;
  border: 1px solid #fecaca;
  color: #b91c1c;
}

.toast-enter-active,
.toast-leave-active {
  transition: opacity 0.2s ease, transform 0.2s ease;
}

.toast-enter-from,
.toast-leave-to {
  opacity: 0;
  transform: translateY(-4px);
}

/* ── ERD 캔버스 카드 ────────────────────────────────────────── */
.erd-card {
  background: #ffffff;
  border: 1px solid rgba(148, 163, 184, 0.24);
  border-radius: 10px;
  padding: 8px;
  overflow: hidden;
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
  width: 32px;
  height: 32px;
  border-radius: 50%;
  border: 3px solid #e5e7eb;
  border-top-color: #2563eb;
  animation: spin 0.7s linear infinite;
}

.mini-spinner {
  display: inline-block;
  width: 12px;
  height: 12px;
  border-radius: 50%;
  border: 2px solid rgba(37, 99, 235, 0.3);
  border-top-color: #2563eb;
  animation: spin 0.7s linear infinite;
  flex-shrink: 0;
}

.mini-spinner.white {
  border-color: rgba(255, 255, 255, 0.3);
  border-top-color: #ffffff;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

.loading-text {
  margin: 0;
  font-size: 0.86rem;
  color: #6b7280;
}

/* ── 모달 공통 ──────────────────────────────────────────────── */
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

.modal-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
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

.modal-enter-active,
.modal-leave-active {
  transition: opacity 0.15s ease;
}

.modal-enter-active .ddl-modal,
.modal-enter-active .migration-modal,
.modal-leave-active .ddl-modal,
.modal-leave-active .migration-modal {
  transition: transform 0.15s ease;
}

.modal-enter-from,
.modal-leave-to {
  opacity: 0;
}

.modal-enter-from .ddl-modal,
.modal-enter-from .migration-modal {
  transform: translateY(8px);
}

/* ── DDL 미리보기 모달 ──────────────────────────────────────── */
.ddl-modal {
  background: #ffffff;
  border-radius: 12px;
  width: 100%;
  max-width: 680px;
  max-height: 80vh;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  box-shadow: 0 20px 40px rgba(0, 0, 0, 0.15);
}

.modal-header-actions {
  display: flex;
  align-items: center;
  gap: 8px;
}

.btn-copy {
  border: 1px solid #d1d5db;
  background: #f9fafb;
  color: #374151;
  padding: 4px 10px;
  border-radius: 6px;
  font-size: 0.76rem;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.12s ease;
}

.btn-copy:hover {
  border-color: #2563eb;
  color: #2563eb;
  background: rgba(37, 99, 235, 0.04);
}

.sql-preview {
  margin: 0;
  padding: 16px 20px;
  font-family: "Fira Code", "Cascadia Code", "Consolas", monospace;
  font-size: 0.8rem;
  line-height: 1.6;
  color: #1e293b;
  background: #f8fafc;
  overflow: auto;
  flex: 1;
  white-space: pre;
}

.sql-preview.compact {
  max-height: 200px;
  border-radius: 8px;
  border: 1px solid #e5e7eb;
  font-size: 0.78rem;
}

/* ── Migration 생성 모달 ────────────────────────────────────── */
.migration-modal {
  background: #ffffff;
  border-radius: 12px;
  width: 100%;
  max-width: 520px;
  max-height: 80vh;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  box-shadow: 0 20px 40px rgba(0, 0, 0, 0.15);
}

.modal-body {
  padding: 16px 20px;
  overflow-y: auto;
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.modal-desc {
  margin: 0 0 8px;
  font-size: 0.83rem;
  color: #6b7280;
  line-height: 1.5;
}

.field-label {
  font-size: 0.8rem;
  font-weight: 600;
  color: #374151;
}

.required {
  color: #ef4444;
}

.field-textarea {
  width: 100%;
  padding: 9px 12px;
  border: 1px solid #d1d5db;
  border-radius: 8px;
  font-size: 0.84rem;
  font-family: inherit;
  color: #0f172a;
  resize: vertical;
  transition: border-color 0.12s ease;
  box-sizing: border-box;
}

.field-textarea:focus {
  outline: none;
  border-color: #2563eb;
  box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.1);
}

.field-textarea:disabled {
  background: #f9fafb;
  color: #6b7280;
}

.inline-error {
  font-size: 0.78rem;
  color: #dc2626;
  padding: 6px 10px;
  background: #fef2f2;
  border: 1px solid #fecaca;
  border-radius: 6px;
}

/* ── Migration 결과 ─────────────────────────────────────────── */
.mig-result {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.mig-meta {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}

.mig-badge {
  padding: 2px 10px;
  border-radius: 999px;
  font-size: 0.72rem;
  font-weight: 600;
  letter-spacing: 0.03em;
}

.status-pending {
  background: rgba(37, 99, 235, 0.1);
  color: #1d4ed8;
  border: 1px solid rgba(37, 99, 235, 0.25);
}

.risk-low {
  background: rgba(22, 163, 74, 0.1);
  color: #15803d;
  border: 1px solid rgba(22, 163, 74, 0.25);
}

.risk-medium {
  background: rgba(245, 158, 11, 0.1);
  color: #d97706;
  border: 1px solid rgba(245, 158, 11, 0.25);
}

.risk-high {
  background: rgba(220, 38, 38, 0.1);
  color: #b91c1c;
  border: 1px solid rgba(220, 38, 38, 0.25);
}

.risk-details {
  display: flex;
  align-items: flex-start;
  gap: 6px;
  padding: 8px 10px;
  background: rgba(245, 158, 11, 0.06);
  border: 1px solid rgba(245, 158, 11, 0.25);
  border-radius: 6px;
  font-size: 0.78rem;
  color: #92400e;
  line-height: 1.5;
  margin: 0;
}

.warn-icon {
  width: 14px;
  height: 14px;
  flex-shrink: 0;
  margin-top: 1px;
}

/* ── 모달 푸터 ──────────────────────────────────────────────── */
.modal-footer {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
  padding: 12px 20px;
  border-top: 1px solid #f3f4f6;
}

/* ── 반응형 ─────────────────────────────────────────────────── */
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

  .section-actions {
    flex-wrap: wrap;
  }
}
</style>
