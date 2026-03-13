<!-- src/views/OAuthCallbackView.vue -->
<template>
  <div class="callback-page">
    <div class="callback-inner">
      <div v-if="errorMsg" class="error-box">
        <p class="error-title">소셜 로그인 실패</p>
        <p class="error-desc">{{ errorMsg }}</p>
        <button class="back-btn" @click="goLogin">로그인 페이지로 돌아가기</button>
      </div>
      <div v-else class="loading-box">
        <span class="spinner"></span>
        <p class="loading-text">로그인 처리 중...</p>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue';
import { useRouter } from 'vue-router';
import { saveSession, type AuthUser } from '@/auth';

const router = useRouter();
const errorMsg = ref('');

function goLogin() {
  router.replace({ name: 'login' });
}

onMounted(() => {
  const params = new URLSearchParams(window.location.search);
  const error = params.get('error');

  if (error) {
    errorMsg.value = '소셜 로그인 중 오류가 발생했습니다. 다시 시도해 주세요.';
    return;
  }

  const accessToken = params.get('accessToken');
  const refreshToken = params.get('refreshToken');
  const userId = params.get('userId');
  const email = params.get('email');
  const name = params.get('name');
  const role = params.get('role');

  if (!accessToken || !refreshToken || !userId || !email || !name || !role) {
    errorMsg.value = '인증 정보가 올바르지 않습니다. 다시 시도해 주세요.';
    return;
  }

  const user: AuthUser = {
    userId,
    email,
    name,
    role: role as AuthUser['role'],
  };

  saveSession(accessToken, refreshToken, user);
  router.replace({ name: 'intro' });
});
</script>

<style scoped>
.callback-page {
  min-height: 100vh;
  background: #ffffff;
  display: flex;
  align-items: center;
  justify-content: center;
  font-family: "Pretendard", "Noto Sans KR", -apple-system, BlinkMacSystemFont, "Segoe UI", system-ui, sans-serif;
}

.callback-inner {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16px;
}

.loading-box {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 14px;
}

.spinner {
  width: 36px;
  height: 36px;
  border: 3px solid #e5e7eb;
  border-top-color: #2563eb;
  border-radius: 50%;
  animation: spin 0.7s linear infinite;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

.loading-text {
  margin: 0;
  font-size: 0.9rem;
  color: #6b7280;
}

.error-box {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
  padding: 32px 28px;
  border-radius: 12px;
  border: 1px solid #fecaca;
  background: #fef2f2;
  max-width: 360px;
  text-align: center;
}

.error-title {
  margin: 0;
  font-size: 1rem;
  font-weight: 600;
  color: #dc2626;
}

.error-desc {
  margin: 0;
  font-size: 0.82rem;
  color: #6b7280;
  line-height: 1.5;
}

.back-btn {
  margin-top: 6px;
  border-radius: 999px;
  border: 1px solid #2563eb;
  background: #2563eb;
  color: #fff;
  font-size: 0.82rem;
  font-weight: 500;
  padding: 8px 20px;
  cursor: pointer;
  transition: background 0.12s ease;
}

.back-btn:hover {
  background: #1d4ed8;
}
</style>
