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
        <div class="user-menu" ref="userMenuRef">
          <button class="user-circle" type="button" @click="toggleMenu" :title="user?.name ?? ''">
            {{ userInitials }}
          </button>
          <div v-if="menuOpen" class="user-dropdown">
            <div class="user-info">
              <span class="user-name">{{ user?.name }}</span>
              <span class="user-email">{{ user?.email }}</span>
            </div>
            <button class="logout-btn" type="button" @click="onLogout">
              로그아웃
            </button>
          </div>
        </div>
      </div>
    </div>
  </header>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from "vue";
import { useRouter, useRoute } from "vue-router";
import { getCurrentUser } from "@/auth";
import { logout } from "@/api/dtmsApi";

const router = useRouter();
const route = useRoute();

const user = computed(() => getCurrentUser());
const menuOpen = ref(false);
const userMenuRef = ref<HTMLElement | null>(null);

const userInitials = computed(() => {
  const name = user.value?.name ?? "";
  return name
    .split(" ")
    .map((w) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase() || "??";
});

const toggleMenu = () => {
  menuOpen.value = !menuOpen.value;
};

const onLogout = async () => {
  menuOpen.value = false;
  await logout();
  router.push({ name: "login" });
};

const onClickOutside = (e: MouseEvent) => {
  if (userMenuRef.value && !userMenuRef.value.contains(e.target as Node)) {
    menuOpen.value = false;
  }
};

onMounted(() => document.addEventListener("click", onClickOutside));
onUnmounted(() => document.removeEventListener("click", onClickOutside));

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

.user-menu {
  position: relative;
}

.user-circle {
  width: 28px;
  height: 28px;
  border-radius: 999px;
  background: #111827;
  color: #e5e7eb;
  font-size: 0.76rem;
  font-weight: 600;
  display: flex;
  align-items: center;
  justify-content: center;
  border: none;
  cursor: pointer;
  transition: opacity 0.12s ease;
}

.user-circle:hover {
  opacity: 0.85;
}

.user-dropdown {
  position: absolute;
  right: 0;
  top: calc(100% + 8px);
  background: #ffffff;
  border: 1px solid rgba(148, 163, 184, 0.3);
  border-radius: 12px;
  box-shadow: 0 8px 24px rgba(15, 23, 42, 0.12);
  min-width: 180px;
  padding: 8px 0;
  z-index: 100;
}

.user-info {
  padding: 8px 14px 10px;
  border-bottom: 1px solid #e5e7eb;
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.user-name {
  font-size: 0.82rem;
  font-weight: 600;
  color: #111827;
}

.user-email {
  font-size: 0.72rem;
  color: #9ca3af;
}

.logout-btn {
  width: 100%;
  padding: 8px 14px;
  border: none;
  background: transparent;
  text-align: left;
  font-size: 0.82rem;
  color: #dc2626;
  cursor: pointer;
  transition: background 0.1s ease;
}

.logout-btn:hover {
  background: #fef2f2;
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
