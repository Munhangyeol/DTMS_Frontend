<!-- src/components/MigrationPanel.vue -->
<template>
  <div class="migration-panel">
    <!-- 헤더 -->
    <div class="panel-header">
      <div class="filter-tabs">
        <button
          v-for="f in filters"
          :key="f.value"
          class="filter-tab"
          :class="{ active: statusFilter === f.value }"
          @click="statusFilter = f.value as any"
        >
          {{ f.label }}
          <span class="tab-count" :class="{ active: statusFilter === f.value }">
            {{ countByStatus(f.value) }}
          </span>
        </button>
      </div>
      <button class="btn-icon" :disabled="isLoading" title="새로고침" @click="load">
        <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5">
          <path d="M13.5 2.5A7 7 0 102.5 11" stroke-linecap="round" />
          <path d="M2 6.5l.5-4.5L6.5 5" stroke-linecap="round" stroke-linejoin="round" />
        </svg>
      </button>
    </div>

    <!-- 로딩 -->
    <div v-if="isLoading" class="loading-wrap">
      <div class="spinner" />
      <p class="loading-text">Migration 이력 조회 중...</p>
    </div>

    <!-- 에러 -->
    <div v-else-if="loadError" class="error-banner">
      <span>{{ loadError }}</span>
      <button class="retry-btn" @click="load">다시 시도</button>
    </div>

    <!-- 빈 상태 -->
    <div v-else-if="!filteredMigrations.length" class="empty-state">
      <svg class="empty-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
        <path d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" stroke-linecap="round" stroke-linejoin="round" />
      </svg>
      <p class="empty-title">{{ statusFilter === 'all' ? 'Migration 이력이 없습니다' : `${statusFilter} 상태의 Migration이 없습니다` }}</p>
      <p class="empty-sub">ERD 변경 후 "Migration 생성" 버튼을 클릭하세요</p>
    </div>

    <!-- Migration 목록 -->
    <div v-else class="migration-list">
      <article v-for="mig in filteredMigrations" :key="mig.migrationId" class="mig-card">
        <div class="mig-card-top">
          <div class="mig-badges">
            <span class="badge" :class="`status-${mig.status.toLowerCase()}`">
              {{ statusLabel(mig.status) }}
            </span>
            <span class="badge" :class="`risk-${mig.riskLevel.toLowerCase()}`">
              위험도 {{ mig.riskLevel }}
            </span>
          </div>
          <div class="mig-actions">
            <button
              v-if="mig.status === 'PENDING'"
              class="btn-approve"
              :disabled="actionLoading === mig.migrationId"
              @click="handleApprove(mig)"
            >
              <span v-if="actionLoading === mig.migrationId" class="mini-spinner" />
              <span v-else>승인</span>
            </button>
            <button
              v-if="mig.status === 'APPROVED'"
              class="btn-apply"
              :disabled="actionLoading === mig.migrationId"
              @click="handleApply(mig)"
            >
              <span v-if="actionLoading === mig.migrationId" class="mini-spinner" />
              <span v-else>DB 적용</span>
            </button>
          </div>
        </div>

        <p class="mig-desc">{{ mig.description }}</p>

        <div v-if="mig.riskDetails?.length" class="risk-details">
          <svg viewBox="0 0 16 16" fill="none" class="warn-icon">
            <path d="M8 2L14 13H2L8 2Z" stroke="#f59e0b" stroke-width="1.5" stroke-linejoin="round" />
            <path d="M8 6v3M8 11v.5" stroke="#f59e0b" stroke-width="1.5" stroke-linecap="round" />
          </svg>
          <span>{{ mig.riskDetails.join(', ') }}</span>
        </div>

        <details class="script-details">
          <summary class="script-summary">스크립트 보기</summary>
          <pre class="sql-preview">{{ mig.script }}</pre>
        </details>

        <div class="mig-meta-footer">
          <span>생성: {{ formatDate(mig.createdAt) }}</span>
          <span v-if="mig.appliedAt">적용: {{ formatDate(mig.appliedAt) }}</span>
          <span class="mig-id">#{{ mig.migrationId }}</span>
        </div>
      </article>
    </div>

    <!-- 적용 확인 다이얼로그 -->
    <Teleport to="body">
      <Transition name="modal">
        <div v-if="showConfirm" class="modal-overlay" @click.self="showConfirm = false">
          <div class="confirm-modal">
            <div class="confirm-header">
              <h3 class="confirm-title">Migration 적용 확인</h3>
            </div>
            <div class="confirm-body">
              <p class="confirm-text">
                이 스크립트를 실제 DB에 적용합니다.<br />
                적용 후에는 롤백이 어려울 수 있습니다.
              </p>
              <pre class="sql-preview compact">{{ pendingApply?.script }}</pre>
            </div>
            <div class="confirm-footer">
              <button class="btn-ghost" @click="showConfirm = false">취소</button>
              <button
                class="btn-apply-confirm"
                :disabled="actionLoading !== null"
                @click="confirmApply"
              >
                <span v-if="actionLoading !== null" class="mini-spinner white" />
                <span v-else>적용</span>
              </button>
            </div>
          </div>
        </div>
      </Transition>
    </Teleport>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import {
  fetchMigrations,
  approveMigration,
  applyMigration,
  type Migration,
  type MigrationStatus,
} from '@/api/dtmsApi';

const props = defineProps<{ projectId: number }>();
const emit = defineEmits<{
  (e: 'toast', msg: string, type?: 'success' | 'error'): void;
}>();

const migrations = ref<Migration[]>([]);
const isLoading = ref(false);
const loadError = ref<string | null>(null);
const actionLoading = ref<number | null>(null);
const statusFilter = ref<'all' | MigrationStatus>('all');

const filters: { value: 'all' | MigrationStatus; label: string }[] = [
  { value: 'all', label: '전체' },
  { value: 'PENDING', label: 'PENDING' },
  { value: 'APPROVED', label: 'APPROVED' },
  { value: 'APPLIED', label: 'APPLIED' },
];

const countByStatus = (status: string) => {
  if (status === 'all') return migrations.value.length;
  return migrations.value.filter((m) => m.status === status).length;
};

const filteredMigrations = computed(() => {
  if (statusFilter.value === 'all') return migrations.value;
  return migrations.value.filter((m) => m.status === statusFilter.value);
});

async function load() {
  isLoading.value = true;
  loadError.value = null;
  try {
    migrations.value = await fetchMigrations(props.projectId);
  } catch (e: any) {
    loadError.value = e.response?.data?.message ?? 'Migration 이력을 불러오지 못했습니다.';
  } finally {
    isLoading.value = false;
  }
}

async function handleApprove(mig: Migration) {
  actionLoading.value = mig.migrationId;
  try {
    await approveMigration(props.projectId, mig.migrationId);
    emit('toast', 'Migration이 승인되었습니다.');
    await load();
  } catch (e: any) {
    emit('toast', e.response?.data?.message ?? '승인에 실패했습니다.', 'error');
  } finally {
    actionLoading.value = null;
  }
}

const showConfirm = ref(false);
const pendingApply = ref<Migration | null>(null);

function handleApply(mig: Migration) {
  pendingApply.value = mig;
  showConfirm.value = true;
}

async function confirmApply() {
  if (!pendingApply.value) return;
  actionLoading.value = pendingApply.value.migrationId;
  try {
    await applyMigration(props.projectId, pendingApply.value.migrationId);
    showConfirm.value = false;
    emit('toast', 'Migration이 DB에 적용되었습니다.');
    await load();
  } catch (e: any) {
    emit('toast', e.response?.data?.message ?? '적용에 실패했습니다.', 'error');
  } finally {
    actionLoading.value = null;
    pendingApply.value = null;
  }
}

function statusLabel(status: MigrationStatus) {
  const labels: Record<MigrationStatus, string> = {
    PENDING: '검토 대기',
    APPROVED: '승인됨',
    REJECTED: '반려됨',
    APPLIED: '적용 완료',
  };
  return labels[status] ?? status;
}

function formatDate(value: string) {
  if (!value) return '-';
  return new Date(value).toLocaleDateString('ko-KR', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  });
}

defineExpose({ load });
onMounted(load);
</script>

<style scoped>
.migration-panel {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

/* ── 패널 헤더 ── */
.panel-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
}

.filter-tabs {
  display: flex;
  gap: 4px;
  flex-wrap: wrap;
}

.filter-tab {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 5px 12px;
  border-radius: 999px;
  border: 1px solid #e5e7eb;
  background: #ffffff;
  font-size: 0.78rem;
  font-weight: 500;
  color: #6b7280;
  cursor: pointer;
  transition: all 0.12s ease;
}

.filter-tab:hover {
  border-color: #2563eb;
  color: #2563eb;
}

.filter-tab.active {
  background: #eff6ff;
  border-color: #2563eb;
  color: #2563eb;
  font-weight: 600;
}

.tab-count {
  font-size: 0.7rem;
  background: #f3f4f6;
  color: #9ca3af;
  padding: 0 5px;
  border-radius: 999px;
  min-width: 18px;
  text-align: center;
}

.tab-count.active {
  background: #dbeafe;
  color: #2563eb;
}

.btn-icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  border-radius: 6px;
  border: 1px solid #e5e7eb;
  background: #ffffff;
  cursor: pointer;
  color: #6b7280;
  transition: all 0.12s ease;
  flex-shrink: 0;
}

.btn-icon:hover:not(:disabled) {
  border-color: #2563eb;
  color: #2563eb;
}

.btn-icon:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.btn-icon svg {
  width: 14px;
  height: 14px;
}

/* ── 로딩 / 에러 / 빈 상태 ── */
.loading-wrap {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
  padding: 60px 0;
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

.error-banner {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  background: #fef2f2;
  border: 1px solid #fecaca;
  border-radius: 8px;
  padding: 10px 14px;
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

.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  padding: 60px 0;
  text-align: center;
}

.empty-icon {
  width: 40px;
  height: 40px;
  color: #9ca3af;
  margin-bottom: 4px;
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

/* ── Migration 목록 ── */
.migration-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.mig-card {
  background: #ffffff;
  border: 1px solid rgba(148, 163, 184, 0.24);
  border-radius: 10px;
  padding: 14px 16px;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.mig-card-top {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
}

.mig-badges {
  display: flex;
  gap: 6px;
  flex-wrap: wrap;
}

.badge {
  padding: 2px 9px;
  border-radius: 999px;
  font-size: 0.71rem;
  font-weight: 600;
  letter-spacing: 0.03em;
}

.status-pending {
  background: rgba(37, 99, 235, 0.1);
  color: #1d4ed8;
  border: 1px solid rgba(37, 99, 235, 0.25);
}

.status-approved {
  background: rgba(22, 163, 74, 0.1);
  color: #15803d;
  border: 1px solid rgba(22, 163, 74, 0.25);
}

.status-rejected {
  background: rgba(220, 38, 38, 0.1);
  color: #b91c1c;
  border: 1px solid rgba(220, 38, 38, 0.25);
}

.status-applied {
  background: rgba(107, 114, 128, 0.12);
  color: #374151;
  border: 1px solid rgba(107, 114, 128, 0.25);
}

.risk-low {
  background: rgba(22, 163, 74, 0.08);
  color: #15803d;
  border: 1px solid rgba(22, 163, 74, 0.2);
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

.mig-actions {
  display: flex;
  gap: 6px;
  flex-shrink: 0;
}

.btn-approve,
.btn-apply {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 5px 12px;
  border-radius: 6px;
  font-size: 0.78rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.12s ease;
}

.btn-approve {
  border: 1px solid #93c5fd;
  background: #eff6ff;
  color: #2563eb;
}

.btn-approve:hover:not(:disabled) {
  background: #dbeafe;
}

.btn-apply {
  border: none;
  background: #1d4ed8;
  color: #ffffff;
}

.btn-apply:hover:not(:disabled) {
  background: #1e40af;
}

.btn-approve:disabled,
.btn-apply:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.mig-desc {
  margin: 0;
  font-size: 0.86rem;
  color: #111827;
  font-weight: 500;
}

.risk-details {
  display: flex;
  align-items: flex-start;
  gap: 6px;
  padding: 7px 10px;
  background: rgba(245, 158, 11, 0.06);
  border: 1px solid rgba(245, 158, 11, 0.25);
  border-radius: 6px;
  font-size: 0.78rem;
  color: #92400e;
  line-height: 1.5;
}

.warn-icon {
  width: 13px;
  height: 13px;
  flex-shrink: 0;
  margin-top: 1px;
}

/* ── 스크립트 details ── */
.script-details {
  border: 1px solid #e5e7eb;
  border-radius: 6px;
  overflow: hidden;
}

.script-summary {
  padding: 6px 10px;
  font-size: 0.78rem;
  font-weight: 500;
  color: #6b7280;
  cursor: pointer;
  user-select: none;
  background: #f9fafb;
  list-style: none;
  transition: background 0.1s ease;
}

.script-summary:hover {
  background: #f3f4f6;
  color: #374151;
}

.script-summary::-webkit-details-marker {
  display: none;
}

.sql-preview {
  margin: 0;
  padding: 12px 14px;
  font-family: "Fira Code", "Cascadia Code", "Consolas", monospace;
  font-size: 0.78rem;
  line-height: 1.6;
  color: #1e293b;
  background: #f8fafc;
  overflow: auto;
  white-space: pre;
  max-height: 180px;
}

.sql-preview.compact {
  max-height: 140px;
  font-size: 0.76rem;
  border-radius: 6px;
  border: 1px solid #e5e7eb;
}

.mig-meta-footer {
  display: flex;
  gap: 12px;
  font-size: 0.72rem;
  color: #9ca3af;
  flex-wrap: wrap;
}

.mig-id {
  margin-left: auto;
  font-family: monospace;
}

/* ── 확인 모달 ── */
.modal-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.35);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 200;
  padding: 16px;
}

.confirm-modal {
  background: #ffffff;
  border-radius: 12px;
  width: 100%;
  max-width: 460px;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  box-shadow: 0 20px 40px rgba(0, 0, 0, 0.15);
}

.confirm-header {
  padding: 16px 20px;
  border-bottom: 1px solid #f3f4f6;
}

.confirm-title {
  margin: 0;
  font-size: 1rem;
  font-weight: 600;
  color: #0f172a;
}

.confirm-body {
  padding: 16px 20px;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.confirm-text {
  margin: 0;
  font-size: 0.84rem;
  color: #6b7280;
  line-height: 1.6;
}

.confirm-footer {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
  padding: 12px 20px;
  border-top: 1px solid #f3f4f6;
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

.btn-apply-confirm {
  border-radius: 8px;
  border: none;
  background: #dc2626;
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

.btn-apply-confirm:hover:not(:disabled) {
  background: #b91c1c;
}

.btn-apply-confirm:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.mini-spinner {
  display: inline-block;
  width: 11px;
  height: 11px;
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

.modal-enter-active,
.modal-leave-active {
  transition: opacity 0.15s ease;
}

.modal-enter-from,
.modal-leave-to {
  opacity: 0;
}
</style>
