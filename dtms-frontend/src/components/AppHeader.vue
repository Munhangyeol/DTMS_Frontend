<!-- src/components/AppHeader.vue -->
<template>
  <header class="app-header">
    <div class="app-header-inner">
      <div class="logo-area">
        <div class="logo-mark">DT</div>
        <div class="logo-text">
          <div class="logo-title">DTMS</div>
          <div class="logo-sub">Database Total Management System</div>
        </div>
      </div>

      <!-- 네비게이션 -->
      <nav class="nav-links">
        <button
          class="nav-link"
          :class="{ 'is-active': route.name === 'projectList' }"
          type="button"
          @click="goProjects"
        >
          프로젝트
        </button>
        <button
          class="nav-link"
          :class="{ 'is-active': route.name === 'workspaceList' }"
          type="button"
          @click="goWorkspaces"
        >
          워크스페이스
        </button>
        <button
          class="nav-link"
          :class="{ 'is-active': route.name === 'docs' }"
          type="button"
          @click="goDocs"
        >
          문서
        </button>
        <button
          class="nav-link"
          :class="{ 'is-active': route.name === 'settings' }"
          type="button"
          @click="goSettings"
        >
          설정
        </button>
      </nav>

      <div class="header-meta">
        <button class="header-cta" type="button">
          워크스페이스 연결
        </button>
        <div class="user-circle">MH</div>
      </div>
    </div>
  </header>
</template>

<script setup lang="ts">
import { useRouter, useRoute } from "vue-router";

const router = useRouter();
const route = useRoute();

const goProjects = () => router.push({ name: "projectList" });
const goWorkspaces = () => router.push({ name: "workspaceList" });
const goDocs = () => router.push({ name: "docs" });
const goSettings = () => router.push({ name: "settings" });
</script>

<style scoped>
.app-header {
  border-bottom: 1px solid rgba(148, 163, 184, 0.35);
  backdrop-filter: blur(10px);
  background: rgba(248, 250, 252, 0.9);
}

.app-header-inner {
  max-width: 1120px;
  margin: 0 auto;
  padding: 10px 24px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 24px;
}

.logo-area {
  display: flex;
  align-items: center;
  gap: 10px;
}

.logo-mark {
  width: 28px;
  height: 28px;
  border-radius: 8px;
  background: linear-gradient(135deg, #111827, #1f2937);
  color: #e5e7eb;
  font-size: 0.8rem;
  font-weight: 700;
  display: flex;
  align-items: center;
  justify-content: center;
}

.logo-text {
  display: flex;
  flex-direction: column;
  gap: 1px;
}

.logo-title {
  font-size: 0.9rem;
  font-weight: 700;
  letter-spacing: -0.03em;
}

.logo-sub {
  font-size: 0.72rem;
  color: #9ca3af;
}

.nav-links {
  display: flex;
  align-items: center;
  gap: 8px;
  flex: 1;
}

.nav-link {
  border: none;
  background: transparent;
  padding: 6px 12px;
  font-size: 0.8rem;
  color: #6b7280;
  cursor: pointer;
  border-radius: 999px;
  transition: background 0.12s ease, color 0.12s ease, transform 0.06s ease;
}

.nav-link:hover {
  background: #e5e7eb;
  color: #111827;
  transform: translateY(-0.5px);
}

.nav-link.is-active {
  background: #e5edff;
  color: #1d4ed8;
  font-weight: 600;
}

.header-meta {
  display: flex;
  align-items: center;
  gap: 10px;
}

.header-cta {
  border-radius: 999px;
  border: 1px solid #d1d5db;
  padding: 6px 12px;
  font-size: 0.78rem;
  background: #ffffff;
  cursor: pointer;
  color: #111827;
}

.header-cta:hover {
  background: #f3f4f6;
}

.user-circle {
  width: 28px;
  height: 28px;
  border-radius: 999px;
  background: #111827;
  color: #e5e7eb;
  font-size: 0.76rem;
  display: flex;
  align-items: center;
  justify-content: center;
}

@media (max-width: 768px) {
  .app-header-inner {
    padding-inline: 16px;
    gap: 12px;
  }

  .nav-links {
    display: none;
  }
}
</style>
