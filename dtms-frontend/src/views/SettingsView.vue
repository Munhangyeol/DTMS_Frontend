<!-- src/views/SettingsView.vue -->
<template>
  <div class="page">
    <AppHeader />

    <main class="page-main">
      <section class="page-hero">
        <div class="hero-left">
          <div class="hero-badge">SETTINGS</div>
          <h1 class="hero-title">팀과 서비스에 맞게 DTMS를 튜닝하세요</h1>
          <p class="hero-subtitle">
            기본 워크스페이스, 알림 채널, 마이그레이션 승인 정책 등
            팀의 워크플로우에 맞춰 설정을 조정할 수 있습니다.
          </p>
        </div>

        <div class="hero-right">
          <span class="hero-right-hint">현재 화면은 UI만 동작합니다.</span>
        </div>
      </section>

      <section class="settings-layout">
        <!-- 왼쪽 사이드 메뉴 -->
        <aside class="settings-nav">
          <button
            v-for="item in navItems"
            :key="item.key"
            class="settings-nav-item"
            :class="{ 'is-active': activeSection === item.key }"
            @click="activeSection = item.key"
          >
            <span class="settings-nav-label">{{ item.label }}</span>
            <span class="settings-nav-desc">{{ item.desc }}</span>
          </button>
        </aside>

        <!-- 오른쪽 내용 -->
        <section class="settings-content">
          <!-- 계정 -->
          <div v-if="activeSection === 'account'" class="settings-card">
            <h2 class="settings-title">내 계정</h2>
            <p class="settings-desc">
              프로필 정보와 기본 워크스페이스를 관리합니다.
            </p>

            <div class="settings-form-grid">
              <div class="form-field">
                <label class="field-label">이름</label>
                <input class="field-input" v-model="account.name" />
              </div>

              <div class="form-field">
                <label class="field-label">이메일</label>
                <input class="field-input" v-model="account.email" disabled />
                <p class="field-help">이메일은 변경할 수 없습니다.</p>
              </div>

              <div class="form-field">
                <label class="field-label">기본 워크스페이스</label>
                <select class="field-input" v-model="account.defaultWorkspaceId">
                  <option
                    v-for="ws in workspaces"
                    :key="ws.id"
                    :value="ws.id"
                  >
                    {{ ws.name }}
                  </option>
                </select>
                <p class="field-help">
                  로그인 시 기본적으로 열리는 워크스페이스입니다.
                </p>
              </div>
            </div>
          </div>

          <!-- 워크스페이스 -->
          <div v-else-if="activeSection === 'workspace'" class="settings-card">
            <h2 class="settings-title">워크스페이스 설정</h2>
            <p class="settings-desc">
              선택한 워크스페이스의 이름, 설명, 사용 환경을 관리합니다.
            </p>

            <div class="inline-field">
              <label class="field-label">현재 워크스페이스</label>
              <select
                class="field-input inline-select"
                v-model="selectedWorkspaceId"
              >
                <option
                  v-for="ws in workspaces"
                  :key="ws.id"
                  :value="ws.id"
                >
                  {{ ws.name }}
                </option>
              </select>
            </div>

            <div v-if="currentWorkspace" class="settings-form-grid">
              <div class="form-field">
                <label class="field-label">이름</label>
                <input class="field-input" v-model="currentWorkspace.name" />
              </div>

              <div class="form-field">
                <label class="field-label">설명</label>
                <textarea
                  class="field-input"
                  rows="3"
                  v-model="currentWorkspace.description"
                />
              </div>

              <div class="form-field">
                <label class="field-label">환경</label>
                <div class="pill-row">
                  <button
                    v-for="env in ['dev', 'stage', 'prod']"
                    :key="env"
                    class="pill-toggle"
                    :class="{ 'is-active': currentWorkspace.env === env }"
                    @click="currentWorkspace.env = env as any"
                  >
                    {{ envLabel(env as any) }}
                  </button>
                </div>
              </div>
            </div>
          </div>

          <!-- 마이그레이션 정책 -->
          <div v-else-if="activeSection === 'migration'" class="settings-card">
            <h2 class="settings-title">마이그레이션 정책</h2>
            <p class="settings-desc">
              DDL 변경에 대한 리뷰/승인 정책과 알림 채널을 설정합니다.
            </p>

            <div class="settings-form-grid">
              <div class="form-field">
                <label class="field-label">운영 DB 마이그레이션</label>
                <div class="toggle-row">
                  <label class="toggle">
                    <input
                      type="checkbox"
                      v-model="migration.requireApprovalProd"
                    />
                    <span class="toggle-slider" />
                  </label>
                  <div class="toggle-text">
                    <div class="toggle-title">승인 필수</div>
                    <div class="toggle-desc">
                      운영 환경에서 DDL 변경 시 최소 1명 이상의 리뷰어 승인이
                      필요합니다.
                    </div>
                  </div>
                </div>
              </div>

              <div class="form-field">
                <label class="field-label">릴리즈 노트 자동 생성</label>
                <div class="toggle-row">
                  <label class="toggle">
                    <input
                      type="checkbox"
                      v-model="migration.generateReleaseNote"
                    />
                    <span class="toggle-slider" />
                  </label>
                  <div class="toggle-text">
                    <div class="toggle-title">마이그레이션 요약 문서 생성</div>
                    <div class="toggle-desc">
                      변경된 스키마 Diff를 기반으로 릴리즈 노트를 자동 생성합니다.
                    </div>
                  </div>
                </div>
              </div>

              <div class="form-field">
                <label class="field-label">알림 채널</label>
                <select
                  class="field-input"
                  v-model="migration.notifyChannel"
                >
                  <option value="none">사용 안 함</option>
                  <option value="email">이메일</option>
                  <option value="slack">Slack Webhook</option>
                </select>
                <p class="field-help">
                  승인 요청 및 배포 결과를 전달할 채널을 선택합니다.
                </p>
              </div>
            </div>
          </div>

          <!-- 알림 -->
          <div
            v-else-if="activeSection === 'notifications'"
            class="settings-card"
          >
            <h2 class="settings-title">알림</h2>
            <p class="settings-desc">
              어떤 이벤트에 대해 알림을 받을지 설정합니다.
            </p>

            <div class="settings-form-grid">
              <div class="form-field">
                <label class="field-label">마이그레이션 이벤트</label>
                <label class="checkbox-row">
                  <input type="checkbox" v-model="notifications.onRequest" />
                  <span>승인 요청이 생성될 때</span>
                </label>
                <label class="checkbox-row">
                  <input type="checkbox" v-model="notifications.onApproved" />
                  <span>승인이 완료될 때</span>
                </label>
                <label class="checkbox-row">
                  <input type="checkbox" v-model="notifications.onDeployed" />
                  <span>배포가 완료될 때</span>
                </label>
              </div>
            </div>
          </div>

          <!-- 저장 버튼 (공통) -->
          <div class="settings-footer">
            <button class="primary-btn" type="button">
              변경 사항 저장 (UI만)
            </button>
          </div>
        </section>
      </section>
    </main>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from "vue";
import { useRouter } from "vue-router";
import AppHeader from "../components/AppHeader.vue";

const router = useRouter();

type WorkspaceEnv = "prod" | "stage" | "dev";

interface Workspace {
  id: number;
  name: string;
  description: string;
  env: WorkspaceEnv;
}

const navItems = [
  { key: "account", label: "내 계정", desc: "프로필 및 기본 워크스페이스" },
  { key: "workspace", label: "워크스페이스", desc: "이름, 설명, 환경" },
  { key: "migration", label: "마이그레이션 정책", desc: "승인/알림 규칙" },
  { key: "notifications", label: "알림", desc: "알림 받을 이벤트" },
] as const;

type SectionKey = (typeof navItems)[number]["key"];

const activeSection = ref<SectionKey>("account");

const workspaces = ref<Workspace[]>([
  {
    id: 1,
    name: "Platform / 공통 인프라",
    description: "플랫폼팀 공통 리소스 워크스페이스",
    env: "prod",
  },
  {
    id: 2,
    name: "커머스 스쿼드",
    description: "커머스 도메인 워크스페이스",
    env: "stage",
  },
]);

const account = ref({
  name: "문한결",
  email: "mh@example.com",
  defaultWorkspaceId: 1,
});

const selectedWorkspaceId = ref(1);

const currentWorkspace = computed(() =>
  workspaces.value.find((w) => w.id === selectedWorkspaceId.value)
);

const migration = ref({
  requireApprovalProd: true,
  generateReleaseNote: true,
  notifyChannel: "slack" as "none" | "email" | "slack",
});

const notifications = ref({
  onRequest: true,
  onApproved: true,
  onDeployed: true,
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

const goProjects = () => router.push({ name: "projectList" });
const goWorkspaces = () => router.push({ name: "workspaceList" });
const goDocs = () => router.push({ name: "docs" });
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

/* ===== 히어로 영역 (다른 View와 공통) ===== */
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
  max-width: 540px;
  line-height: 1.6;
}

.hero-right {
  display: flex;
  align-items: center;
}

.hero-right-hint {
  font-size: 0.78rem;
  color: #9ca3af;
}

/* ===== 레이아웃 ===== */
.settings-layout {
  display: grid;
  grid-template-columns: 240px minmax(0, 1fr);
  gap: 16px;
}

/* 좌측 nav */
.settings-nav {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.settings-nav-item {
  border-radius: 12px;
  border: 1px solid transparent;
  padding: 10px 12px;
  background: transparent;
  cursor: pointer;
  text-align: left;
  transition: background 0.12s ease, border-color 0.12s ease;
}

.settings-nav-item:hover {
  background: #f3f4f6;
}

.settings-nav-item.is-active {
  background: #eef2ff;
  border-color: #c7d2fe;
}

.settings-nav-label {
  display: block;
  font-size: 0.84rem;
  font-weight: 600;
  color: #111827;
}

.settings-nav-desc {
  display: block;
  font-size: 0.75rem;
  color: #6b7280;
}

/* 우측 content */
.settings-content {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.settings-card {
  background: #ffffff;
  border-radius: 14px;
  border: 1px solid #e5e7eb;
  padding: 16px 16px 14px;
  box-shadow: 0 6px 14px rgba(15, 23, 42, 0.04);
}

.settings-title {
  margin: 0 0 4px;
  font-size: 0.98rem;
  font-weight: 600;
}

.settings-desc {
  margin: 0 0 12px;
  font-size: 0.8rem;
  color: #6b7280;
}

/* 폼 */
.settings-form-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 10px 14px;
}

.form-field {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.field-label {
  font-size: 0.78rem;
  color: #6b7280;
}

.field-input {
  border-radius: 10px;
  border: 1px solid #d1d5db;
  padding: 7px 10px;
  font-size: 0.8rem;
  background: #ffffff;
}

.field-input:disabled {
  background: #f9fafb;
  color: #9ca3af;
}

.field-help {
  font-size: 0.72rem;
  color: #9ca3af;
}

/* 인라인 필드 */
.inline-field {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 10px;
}

.inline-select {
  max-width: 260px;
}

/* pill toggle */
.pill-row {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.pill-toggle {
  border-radius: 999px;
  border: 1px solid #e5e7eb;
  padding: 4px 10px;
  font-size: 0.78rem;
  background: #ffffff;
  cursor: pointer;
  color: #4b5563;
}

.pill-toggle.is-active {
  background: #e5edff;
  border-color: #c7d2fe;
  color: #1d4ed8;
}

/* toggle switch */
.toggle-row {
  display: flex;
  align-items: flex-start;
  gap: 10px;
}

.toggle {
  position: relative;
  width: 40px;
  height: 22px;
  display: inline-block;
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
  background: #e5e7eb;
  border-radius: 999px;
  transition: 0.2s;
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
  transition: 0.2s;
}

.toggle input:checked + .toggle-slider {
  background: #1d4ed8;
}

.toggle input:checked + .toggle-slider::before {
  transform: translateX(16px);
}

.toggle-text {
  flex: 1;
}

.toggle-title {
  font-size: 0.8rem;
  font-weight: 600;
}

.toggle-desc {
  font-size: 0.76rem;
  color: #6b7280;
}

/* 체크박스 */
.checkbox-row {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 0.8rem;
  color: #4b5563;
}

/* footer */
.settings-footer {
  margin-top: 6px;
  display: flex;
  justify-content: flex-end;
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

/* 반응형 */
@media (max-width: 768px) {
  .page-main {
    padding-inline: 16px;
  }

  .settings-layout {
    grid-template-columns: minmax(0, 1fr);
  }

  .settings-form-grid {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
