// src/router/index.ts
import { createRouter, createWebHistory, type RouteRecordRaw } from "vue-router";
import LoginView from "../views/LoginView.vue";
import SignupView from "../views/SignupView.vue";
import ProjectListView from "../views/ProjectListView.vue";
import ProjectDetailView from "../views/ProjectDetailView.vue";

// 새로 만든 뷰들 import
import WorkspaceListView from "../views/WorkspaceListView.vue";
import DocsView from "../views/DocsView.vue";
import SettingsView from "../views/SettingsView.vue";
import IntroView from "../views/IntroView.vue";
import OAuthCallbackView from "../views/OAuthCallbackView.vue";

import { getCurrentUser } from "@/auth";

const routes: RouteRecordRaw[] = [
  {
    path: "/intro",
    name: "intro",
    component: IntroView,
    meta: { public: true },
  },
  {
    path: "/login",
    name: "login",
    component: LoginView,
    meta: { public: true },
  },
  {
    path: "/signup",
    name: "signup",
    component: SignupView,
    meta: { public: true },
  },
  {
    path: "/auth/callback",
    name: "oauthCallback",
    component: OAuthCallbackView,
    meta: { public: true },
  },
  {
    path: "/",
    redirect: "/intro",
  },
  {
    path: "/projects",
    name: "projectList",
    component: ProjectListView,
  },
  {
    path: "/projects/:id",
    name: "projectDetail",
    component: ProjectDetailView,
  },
  {
    path: "/workspaces",
    name: "workspaceList",
    component: WorkspaceListView,
  },
  {
    path: "/docs",
    name: "docs",
    component: DocsView,
  },
  {
    path: "/settings",
    name: "settings",
    component: SettingsView,
  },
  {
    path: "/:pathMatch(.*)*",
    redirect: "/login",
  },
];

const router = createRouter({
  history: createWebHistory(),
  routes,
});

// ===== 로그인 여부 확인 =====
router.beforeEach((to, from, next) => {
  const user = getCurrentUser();
  console.log("[router.beforeEach] to =", to.fullPath, "user =", user);

  // 1) public 페이지는 기본적으로 통과
  if (to.meta.public) {
    // 이미 로그인한 상태에서 /login 들어오면 바로 /projects로 튕기기
    if (to.name === "login" && user) {
      return next({ name: "projectList" });
    }
    return next();
  }

  // 2) 보호된 페이지인데 로그인 안 되어 있으면 /login으로
  if (!user) {
    return next({
      name: "login",
      query: { redirect: to.fullPath },
    });
  }

  // 3) 나머지는 통과
  next();
});

export default router;
