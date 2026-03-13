<!-- src/views/SettingsView.vue -->
<template>
  <div class="page">
    <AppHeader />

    <main class="page-main">
      <div class="page-header">
        <h1 class="page-title">Settings</h1>
      </div>

      <div class="settings-layout">

        <!-- ── 좌측 사이드바 네비게이션 ── -->
        <nav class="settings-nav">
          <ul class="nav-list">
            <li
              v-for="item in navItems"
              :key="item.key"
              class="nav-item"
              :class="{ active: activeSection === item.key }"
              @click="activeSection = item.key"
            >
              <span class="nav-icon" v-html="item.icon" />
              <span class="nav-label">{{ item.label }}</span>
            </li>
          </ul>
        </nav>

        <!-- ── 우측 콘텐츠 ── -->
        <div class="settings-content">

          <!-- ① 내 계정 -->
          <section v-if="activeSection === 'account'" class="settings-section">
            <div class="section-head">
              <h2 class="section-title">내 계정</h2>
              <p class="section-desc">프로필 정보와 기본 워크스페이스를 관리합니다.</p>
            </div>
            <div class="section-divider" />
            <div v-if="accountLoading" class="section-loading">
              <div class="spinner" />
            </div>
            <div v-else class="section-body">
              <div class="form-row">
                <div class="form-field">
                  <label class="field-label">이름</label>
                  <input class="field-input" v-model="account.name" placeholder="이름" />
                </div>
                <div class="form-field">
                  <label class="field-label">이메일</label>
                  <input class="field-input" v-model="account.email" disabled />
                  <p class="field-help">이메일은 변경할 수 없습니다.</p>
                </div>
              </div>
              <div class="form-field">
                <label class="field-label">기본 워크스페이스</label>
                <select
                  class="field-input field-select"
                  v-model="account.defaultWorkspaceId"
                  :disabled="!workspaceStore.workspaces.length"
                >
                  <option v-if="!workspaceStore.workspaces.length" :value="null">워크스페이스 없음</option>
                  <option
                    v-for="ws in workspaceStore.workspaces"
                    :key="ws.workspaceId"
                    :value="ws.workspaceId"
                  >
                    {{ ws.name }}
                  </option>
                </select>
                <p class="field-help">로그인 시 기본적으로 열리는 워크스페이스입니다.</p>
              </div>
              <div v-if="accountSaveMsg" class="save-msg" :class="accountSaveMsgType">{{ accountSaveMsg }}</div>
            </div>
            <div class="section-footer">
              <button class="btn-save" type="button" @click="saveAccount">변경 사항 저장</button>
            </div>
          </section>

          <!-- ② 워크스페이스 -->
          <section v-else-if="activeSection === 'workspace'" class="settings-section">
            <div class="section-head">
              <div class="section-head-left">
                <h2 class="section-title">워크스페이스 설정</h2>
                <p class="section-desc">선택한 워크스페이스의 이름, 설명, 환경을 관리합니다.</p>
              </div>
              <select
                class="head-select"
                v-model="selectedWorkspaceId"
                @change="onWorkspaceChange"
              >
                <option v-if="!workspaceStore.workspaces.length" :value="null">워크스페이스 없음</option>
                <option
                  v-for="ws in workspaceStore.workspaces"
                  :key="ws.workspaceId"
                  :value="ws.workspaceId"
                >
                  {{ ws.name }}
                </option>
              </select>
            </div>
            <div class="section-divider" />
            <div v-if="workspaceStore.isLoading" class="section-loading">
              <div class="spinner" />
            </div>
            <div v-else-if="workspaceForm" class="section-body">
              <div class="form-row">
                <div class="form-field">
                  <label class="field-label">이름</label>
                  <input class="field-input" v-model="workspaceForm.name" />
                </div>
                <div class="form-field">
                  <label class="field-label">설명</label>
                  <textarea class="field-input" rows="2" v-model="workspaceForm.description" />
                </div>
              </div>
              <div class="form-field">
                <label class="field-label">환경</label>
                <div class="pill-row">
                  <button
                    v-for="env in (['DEVELOPMENT', 'STAGING', 'PRODUCTION'] as const)"
                    :key="env"
                    class="pill-toggle"
                    :class="{ active: workspaceForm.environment === env }"
                    @click="workspaceForm.environment = env"
                  >
                    {{ envLabel(env) }}
                  </button>
                </div>
              </div>
              <div class="form-field">
                <label class="field-label">승인 정책</label>
                <div class="pill-row">
                  <button
                    v-for="policy in (['AUTO', 'MANUAL'] as const)"
                    :key="policy"
                    class="pill-toggle"
                    :class="{ active: workspaceForm.approvalPolicy === policy }"
                    @click="workspaceForm.approvalPolicy = policy"
                  >
                    {{ policy === 'AUTO' ? '자동 승인' : '수동 승인' }}
                  </button>
                </div>
                <p class="field-help">수동 승인: Migration 적용 전 OWNER가 승인해야 합니다.</p>
              </div>
              <div v-if="wsSaveMsg" class="save-msg" :class="wsSaveMsgType">{{ wsSaveMsg }}</div>
            </div>
            <div v-else class="section-body">
              <p class="empty-hint">워크스페이스를 선택하세요.</p>
            </div>
            <div class="section-footer">
              <button class="btn-save" type="button" :disabled="!workspaceForm || isSavingWs" @click="saveWorkspace">
                <span v-if="isSavingWs" class="mini-spinner dark" />
                <span v-else>변경 사항 저장</span>
              </button>
            </div>
          </section>

          <!-- ③ 마이그레이션 정책 -->
          <section v-else-if="activeSection === 'migration'" class="settings-section">
            <div class="section-head">
              <h2 class="section-title">마이그레이션 정책</h2>
              <p class="section-desc">DDL 변경에 대한 리뷰/승인 정책과 알림 채널을 설정합니다.</p>
            </div>
            <div class="section-divider" />
            <div class="section-body">
              <div class="toggle-field">
                <div class="toggle-info">
                  <p class="toggle-title">운영 DB 승인 필수</p>
                  <p class="toggle-desc">운영 환경 DDL 변경 시 최소 1명 이상의 리뷰어 승인이 필요합니다.</p>
                </div>
                <label class="toggle">
                  <input type="checkbox" v-model="migration.requireApprovalProd" />
                  <span class="toggle-slider" />
                </label>
              </div>
              <div class="toggle-field">
                <div class="toggle-info">
                  <p class="toggle-title">릴리즈 노트 자동 생성</p>
                  <p class="toggle-desc">변경된 스키마 Diff를 기반으로 릴리즈 노트를 자동 생성합니다.</p>
                </div>
                <label class="toggle">
                  <input type="checkbox" v-model="migration.generateReleaseNote" />
                  <span class="toggle-slider" />
                </label>
              </div>
              <div class="form-field">
                <label class="field-label">알림 채널</label>
                <select class="field-input field-select" v-model="migration.notifyChannel">
                  <option value="none">사용 안 함</option>
                  <option value="email">이메일</option>
                  <option value="slack">Slack Webhook</option>
                </select>
                <p class="field-help">승인 요청 및 배포 결과를 전달할 채널을 선택합니다.</p>
              </div>
            </div>
            <div class="section-footer">
              <button class="btn-save" type="button">변경 사항 저장</button>
            </div>
          </section>

          <!-- ④ 알림 -->
          <section v-else-if="activeSection === 'notifications'" class="settings-section">
            <div class="section-head">
              <h2 class="section-title">알림</h2>
              <p class="section-desc">어떤 이벤트에 대해 알림을 받을지 설정합니다.</p>
            </div>
            <div class="section-divider" />
            <div class="section-body">
              <div class="toggle-field">
                <div class="toggle-info">
                  <p class="toggle-title">승인 요청 생성 시</p>
                  <p class="toggle-desc">새로운 마이그레이션 승인 요청이 생성될 때 알림을 받습니다.</p>
                </div>
                <label class="toggle">
                  <input type="checkbox" v-model="notifications.onRequest" />
                  <span class="toggle-slider" />
                </label>
              </div>
              <div class="toggle-field">
                <div class="toggle-info">
                  <p class="toggle-title">승인 완료 시</p>
                  <p class="toggle-desc">리뷰어가 마이그레이션을 승인했을 때 알림을 받습니다.</p>
                </div>
                <label class="toggle">
                  <input type="checkbox" v-model="notifications.onApproved" />
                  <span class="toggle-slider" />
                </label>
              </div>
              <div class="toggle-field">
                <div class="toggle-info">
                  <p class="toggle-title">배포 완료 시</p>
                  <p class="toggle-desc">마이그레이션 배포가 완료되었을 때 알림을 받습니다.</p>
                </div>
                <label class="toggle">
                  <input type="checkbox" v-model="notifications.onDeployed" />
                  <span class="toggle-slider" />
                </label>
              </div>
            </div>
            <div class="section-footer">
              <button class="btn-save" type="button">변경 사항 저장</button>
            </div>
          </section>

        </div>
      </div>
    </main>
  </div>
</template>

<script setup lang="ts">
import { onMounted, ref, watch } from "vue";
import AppHeader from "../components/AppHeader.vue";
import { useWorkspaceStore } from "../stores/workspace";
import { updateWorkspace, type WorkspaceEnvironment, type ApprovalPolicy } from "../api/dtmsApi";
import { getCurrentUser } from "../auth";

type SectionKey = "account" | "workspace" | "migration" | "notifications";

const workspaceStore = useWorkspaceStore();
const activeSection = ref<SectionKey>("account");

// ── 계정 ─────────────────────────────────────────────────────
const accountLoading = ref(true);
const accountSaveMsg = ref("");
const accountSaveMsgType = ref<"success" | "error">("success");

const PREF_KEY = "dtms_account_prefs";

const account = ref({
  name: "",
  email: "",
  defaultWorkspaceId: null as number | null,
});

function loadAccountPrefs() {
  const user = getCurrentUser();
  account.value.name = user?.name ?? "";
  account.value.email = user?.email ?? "";

  const raw = localStorage.getItem(PREF_KEY);
  if (raw) {
    try {
      const prefs = JSON.parse(raw);
      account.value.defaultWorkspaceId = prefs.defaultWorkspaceId ?? null;
    } catch {}
  }
  accountLoading.value = false;
}

function saveAccount() {
  const prefs = { defaultWorkspaceId: account.value.defaultWorkspaceId };
  localStorage.setItem(PREF_KEY, JSON.stringify(prefs));

  // Update session user name in localStorage
  const SESSION_KEY = "dtms_current_user";
  const raw = localStorage.getItem(SESSION_KEY);
  if (raw) {
    try {
      const session = JSON.parse(raw);
      if (session.user) session.user.name = account.value.name;
      localStorage.setItem(SESSION_KEY, JSON.stringify(session));
    } catch {}
  }

  accountSaveMsg.value = "설정이 저장되었습니다.";
  accountSaveMsgType.value = "success";
  setTimeout(() => { accountSaveMsg.value = ""; }, 3000);
}

// ── 워크스페이스 설정 ────────────────────────────────────────
const selectedWorkspaceId = ref<number | null>(null);
const isSavingWs = ref(false);
const wsSaveMsg = ref("");
const wsSaveMsgType = ref<"success" | "error">("success");

interface WsForm {
  name: string;
  description: string;
  environment: WorkspaceEnvironment;
  approvalPolicy: ApprovalPolicy;
}

const workspaceForm = ref<WsForm | null>(null);

function onWorkspaceChange() {
  const ws = workspaceStore.workspaces.find((w) => w.workspaceId === selectedWorkspaceId.value);
  if (!ws) { workspaceForm.value = null; return; }
  workspaceForm.value = {
    name: ws.name,
    description: ws.description ?? "",
    environment: ws.environment,
    approvalPolicy: ws.approvalPolicy,
  };
  wsSaveMsg.value = "";
}

async function saveWorkspace() {
  if (!selectedWorkspaceId.value || !workspaceForm.value) return;
  isSavingWs.value = true;
  wsSaveMsg.value = "";
  try {
    await workspaceStore.editWorkspace(selectedWorkspaceId.value, {
      name: workspaceForm.value.name,
      description: workspaceForm.value.description,
      environment: workspaceForm.value.environment,
      approvalPolicy: workspaceForm.value.approvalPolicy,
    });
    wsSaveMsg.value = "워크스페이스 설정이 저장되었습니다.";
    wsSaveMsgType.value = "success";
    setTimeout(() => { wsSaveMsg.value = ""; }, 3000);
  } catch (e: any) {
    wsSaveMsg.value = e.response?.data?.message ?? "저장에 실패했습니다.";
    wsSaveMsgType.value = "error";
  } finally {
    isSavingWs.value = false;
  }
}

watch(
  () => workspaceStore.workspaces,
  (list) => {
    if (list.length && !selectedWorkspaceId.value) {
      selectedWorkspaceId.value = list[0]?.workspaceId ?? null;
      onWorkspaceChange();
    }
  },
);

const envLabel = (env: WorkspaceEnvironment) => {
  const map: Record<WorkspaceEnvironment, string> = {
    PRODUCTION: "Production",
    STAGING: "Staging",
    DEVELOPMENT: "Development",
  };
  return map[env];
};

// ── 마이그레이션 정책 (UI only) ──────────────────────────────
const migration = ref({
  requireApprovalProd: true,
  generateReleaseNote: true,
  notifyChannel: "slack" as "none" | "email" | "slack",
});

// ── 알림 (UI only) ───────────────────────────────────────────
const notifications = ref({
  onRequest: true,
  onApproved: true,
  onDeployed: true,
});

const navItems: { key: SectionKey; label: string; icon: string }[] = [
  {
    key: "account",
    label: "내 계정",
    icon: `<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="8" cy="5" r="3"/><path d="M2 14c0-3.314 2.686-6 6-6s6 2.686 6 6" stroke-linecap="round"/></svg>`,
  },
  {
    key: "workspace",
    label: "워크스페이스",
    icon: `<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5"><rect x="1" y="3" width="14" height="10" rx="1.5"/><path d="M5 3V2M11 3V2" stroke-linecap="round"/></svg>`,
  },
  {
    key: "migration",
    label: "마이그레이션 정책",
    icon: `<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M2 8h12M10 4l4 4-4 4" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
  },
  {
    key: "notifications",
    label: "알림",
    icon: `<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M8 2a5 5 0 015 5c0 3 1 4 1 4H2s1-1 1-4a5 5 0 015-5z"/><path d="M6.5 13a1.5 1.5 0 003 0" stroke-linecap="round"/></svg>`,
  },
];

onMounted(async () => {
  loadAccountPrefs();
  if (!workspaceStore.workspaces.length) {
    await workspaceStore.loadWorkspaces();
  }
  if (workspaceStore.workspaces.length && !selectedWorkspaceId.value) {
    selectedWorkspaceId.value = workspaceStore.workspaces[0]?.workspaceId ?? null;
    onWorkspaceChange();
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
  margin-bottom: 28px;
}

.page-title {
  margin: 0;
  font-size: 1.5rem;
  font-weight: 600;
  letter-spacing: -0.03em;
}

/* ── 2단 레이아웃 ────────────────────────────────────────────── */
.settings-layout {
  display: grid;
  grid-template-columns: 220px 1fr;
  gap: 24px;
  align-items: start;
}

/* ── 사이드바 네비게이션 ─────────────────────────────────────── */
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

/* ── 콘텐츠 영역 ─────────────────────────────────────────────── */
.settings-content {
  min-width: 0;
}

/* ── 섹션 카드 ──────────────────────────────────────────────── */
.settings-section {
  background: #ffffff;
  border: 1px solid rgba(148, 163, 184, 0.24);
  border-radius: 10px;
  overflow: hidden;
}

.section-head {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20px 24px 16px;
}

.section-head-left {
  flex: 1;
  min-width: 0;
}

.section-title {
  margin: 0 0 4px;
  font-size: 1rem;
  font-weight: 600;
  color: #0f172a;
}

.section-desc {
  margin: 0;
  font-size: 0.8rem;
  color: #6b7280;
}

.head-select {
  padding: 6px 10px;
  border-radius: 6px;
  border: 1px solid #d1d5db;
  background: #ffffff;
  color: #111827;
  font-size: 0.8rem;
  outline: none;
  cursor: pointer;
  transition: border-color 0.12s ease;
  flex-shrink: 0;
  margin-left: 16px;
  max-width: 200px;
}

.head-select:focus {
  border-color: #2563eb;
}

.section-divider {
  height: 1px;
  background: #f3f4f6;
}

.section-loading {
  display: flex;
  justify-content: center;
  padding: 32px;
}

.spinner {
  width: 24px;
  height: 24px;
  border-radius: 50%;
  border: 2px solid #e5e7eb;
  border-top-color: #2563eb;
  animation: spin 0.7s linear infinite;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

.section-body {
  padding: 20px 24px;
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.section-footer {
  padding: 14px 24px;
  background: #fafafa;
  border-top: 1px solid #f3f4f6;
  display: flex;
  justify-content: flex-end;
}

.empty-hint {
  margin: 0;
  font-size: 0.84rem;
  color: #9ca3af;
}

/* ── 저장 버튼 ──────────────────────────────────────────────── */
.btn-save {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  border-radius: 6px;
  border: 1px solid #c7d2fe;
  background: #eff6ff;
  color: #2563eb;
  font-size: 0.82rem;
  font-weight: 500;
  padding: 7px 14px;
  cursor: pointer;
  transition: background 0.12s ease, border-color 0.12s ease;
}

.btn-save:hover:not(:disabled) {
  background: #dbeafe;
  border-color: #93c5fd;
}

.btn-save:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

/* ── 저장 메시지 ─────────────────────────────────────────────── */
.save-msg {
  padding: 8px 12px;
  border-radius: 6px;
  font-size: 0.82rem;
  font-weight: 500;
}

.save-msg.success {
  background: #f0fdf4;
  border: 1px solid #bbf7d0;
  color: #15803d;
}

.save-msg.error {
  background: #fef2f2;
  border: 1px solid #fecaca;
  color: #b91c1c;
}

/* ── 폼 ─────────────────────────────────────────────────────── */
.form-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;
}

.form-field {
  display: flex;
  flex-direction: column;
  gap: 5px;
}

.field-label {
  font-size: 0.8rem;
  font-weight: 500;
  color: #374151;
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
}

.field-input:focus {
  border-color: #2563eb;
  box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.1);
}

.field-input:disabled {
  background: #f9fafb;
  color: #9ca3af;
  cursor: not-allowed;
}

.field-select {
  cursor: pointer;
}

.field-help {
  margin: 0;
  font-size: 0.73rem;
  color: #9ca3af;
}

/* ── pill 토글 ─────────────────────────────────────────────── */
.pill-row {
  display: flex;
  gap: 6px;
}

.pill-toggle {
  border-radius: 6px;
  border: 1px solid #d1d5db;
  padding: 5px 14px;
  font-size: 0.78rem;
  background: #ffffff;
  cursor: pointer;
  color: #4b5563;
  transition: border-color 0.12s ease, background 0.12s ease, color 0.12s ease;
}

.pill-toggle:hover {
  border-color: #2563eb;
  color: #2563eb;
}

.pill-toggle.active {
  background: #eff6ff;
  border-color: #2563eb;
  color: #2563eb;
  font-weight: 600;
}

/* ── 토글 스위치 ────────────────────────────────────────────── */
.toggle-field {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 20px;
  padding: 4px 0;
}

.toggle-info {
  flex: 1;
}

.toggle-title {
  margin: 0 0 2px;
  font-size: 0.86rem;
  font-weight: 500;
  color: #111827;
}

.toggle-desc {
  margin: 0;
  font-size: 0.77rem;
  color: #6b7280;
  line-height: 1.5;
}

.toggle {
  position: relative;
  width: 40px;
  height: 22px;
  display: inline-block;
  flex-shrink: 0;
}

.toggle input {
  opacity: 0;
  width: 0;
  height: 0;
}

.toggle-slider {
  position: absolute;
  cursor: pointer;
  inset: 0;
  background: #d1d5db;
  border-radius: 999px;
  transition: background 0.18s ease;
}

.toggle-slider::before {
  content: "";
  position: absolute;
  height: 16px;
  width: 16px;
  left: 3px;
  top: 3px;
  background: #ffffff;
  border-radius: 999px;
  transition: transform 0.18s ease;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.15);
}

.toggle input:checked + .toggle-slider {
  background: #2563eb;
}

.toggle input:checked + .toggle-slider::before {
  transform: translateX(18px);
}

/* ── 미니 스피너 ────────────────────────────────────────────── */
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

.mini-spinner.dark {
  border-color: rgba(37, 99, 235, 0.3);
  border-top-color: #2563eb;
}

/* ── 반응형 ─────────────────────────────────────────────────── */
@media (max-width: 768px) {
  .settings-layout {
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
}

@media (max-width: 640px) {
  .page-main {
    padding-inline: 16px;
  }

  .form-row {
    grid-template-columns: 1fr;
  }

  .section-head {
    flex-direction: column;
    align-items: flex-start;
    gap: 10px;
  }

  .head-select {
    margin-left: 0;
    width: 100%;
    max-width: 100%;
  }
}
</style>
