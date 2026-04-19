<!-- src/views/LoginView.vue -->
<template>
  <div class="login-page">
    <div class="login-inner">

      <!-- ── 로고 ── -->
      <img :src="logoSrc" class="logo-img" alt="MOEUM" />

      <!-- ── 로그인 카드 ── -->
      <section class="login-card">
        <h1 class="card-title">워크스페이스 로그인</h1>
        <p class="card-subtitle">
          MOEUM에 로그인하고 프로젝트를 계속 이어서 작업하세요.
        </p>

        <form class="login-form" @submit.prevent="onSubmit">
          <label class="field">
            <span class="field-label">이메일</span>
            <input
              v-model="email"
              type="email"
              class="field-input"
              placeholder="이메일을 입력하세요"
              required
              :disabled="loading"
            />
          </label>

          <label class="field">
            <span class="field-label">비밀번호</span>
            <input
              v-model="password"
              type="password"
              class="field-input"
              placeholder="비밀번호를 입력하세요"
              required
              :disabled="loading"
            />
          </label>

          <p v-if="errorMsg" class="error-msg">{{ errorMsg }}</p>

          <div class="field-row between">
            <label class="checkbox">
              <input type="checkbox" v-model="remember" />
              <span>로그인 상태 유지</span>
            </label>
            <button type="button" class="link-btn">
              비밀번호 재설정
            </button>
          </div>

          <button type="submit" class="login-btn" :disabled="loading">
            <span v-if="loading" class="btn-spinner"></span>
            <span>{{ loading ? '로그인 중...' : '로그인' }}</span>
          </button>

          <div class="divider-row">
            <span class="divider-line"></span>
            <span class="divider-text">소셜 로그인</span>
            <span class="divider-line"></span>
          </div>

          <button type="button" class="social-btn kakao-btn" :disabled="loading" @click="onKakaoLogin">
            <svg class="social-icon" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M12 3C7.03 3 3 6.36 3 10.5c0 2.68 1.66 5.03 4.16 6.41l-.91 3.37a.3.3 0 0 0 .45.33l3.94-2.6A10.6 10.6 0 0 0 12 18c4.97 0 9-3.36 9-7.5S16.97 3 12 3Z" fill="#3A1D1D"/>
            </svg>
            카카오로 로그인
          </button>

          <button type="button" class="social-btn google-btn" :disabled="loading" @click="onGoogleLogin">
            <svg class="social-icon" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
              <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
              <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
              <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z" fill="#FBBC05"/>
              <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
            </svg>
            Google로 로그인
          </button>
        </form>

        <p class="signup-row">
          계정이 없으신가요?
          <RouterLink to="/signup" class="signup-link">회원가입</RouterLink>
        </p>
      </section>

      <!-- ── 하단 태그라인 ── -->
      <div class="tagline">
        <p class="tagline-headline">조직의 DB 스키마, 한 번에 정리하는 방법</p>
        <p class="tagline-sub">
          <span class="nowrap">MOEUM을 이용해서 서비스별 스키마와 마이그레이션 이력을 한 곳에서 관리하고,</span><br />변경 사항을 안전하게 배포하세요.
        </p>
      </div>

    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { useRouter, useRoute, RouterLink } from 'vue-router';
import { login, redirectToKakaoLogin, redirectToGoogleLogin } from '@/api/dtmsApi';
import logoSrc from '@/assets/moeum-logo.png';

const router = useRouter();
const route = useRoute();

const email = ref('');
const password = ref('');
const remember = ref(true);
const errorMsg = ref('');
const loading = ref(false);

const onKakaoLogin = () => redirectToKakaoLogin(remember.value);
const onGoogleLogin = () => redirectToGoogleLogin();

const onSubmit = async () => {
  errorMsg.value = '';
  loading.value = true;

  try {
    await login({ email: email.value.trim(), password: password.value });

    const redirect = route.query.redirect as string | undefined;
    if (redirect) {
      router.push(redirect);
    } else {
      router.push({ name: 'intro' });
    }
  } catch (err: unknown) {
    const status = (err as { response?: { status?: number } })?.response?.status;
    if (status === 401) {
      errorMsg.value = '이메일 또는 비밀번호가 올바르지 않습니다.';
    } else if (status === 400) {
      errorMsg.value = '이메일과 비밀번호를 모두 입력해 주세요.';
    } else {
      errorMsg.value = '서버에 연결할 수 없습니다. 잠시 후 다시 시도해 주세요.';
    }
  } finally {
    loading.value = false;
  }
};
</script>

<style scoped>
/* ── 기본 ───────────────────────────────────────────────── */
.login-page {
  min-height: 100vh;
  background: #ffffff;
  display: flex;
  align-items: center;
  justify-content: center;
  font-family: "Pretendard", "Noto Sans KR", -apple-system, BlinkMacSystemFont,
    "Segoe UI", system-ui, sans-serif;
  color: #0f172a;
  padding: 40px 24px;
}

.login-inner {
  width: 100%;
  max-width: 400px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0;
}

/* ── 로고 ───────────────────────────────────────────────── */
.logo-img {
  width: 128px;
  height: 128px;
  object-fit: contain;
  border-radius: 50%;
  margin-bottom: -30px;
}

/* ── 로그인 카드 ─────────────────────────────────────────── */
.login-card {
  width: 100%;
  margin-bottom: 16px;
  background: #ffffff;
  border-radius: 12px;
  border: 1px solid rgba(148, 163, 184, 0.24);
  box-shadow: 0 10px 32px rgba(15, 23, 42, 0.08);
  padding: 28px 24px 20px;
}

.card-title {
  margin: 0;
  font-size: 1.05rem;
  font-weight: 600;
  letter-spacing: -0.02em;
  color: #0f172a;
}

.card-subtitle {
  margin: 5px 0 20px;
  font-size: 0.78rem;
  color: #6b7280;
  line-height: 1.5;
}

/* ── 폼 ─────────────────────────────────────────────────── */
.login-form {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.field {
  display: flex;
  flex-direction: column;
  gap: 5px;
}

.field-label {
  font-size: 0.78rem;
  font-weight: 500;
  color: #374151;
}

.field-input {
  border-radius: 6px;
  border: 1px solid #d1d5db;
  padding: 8px 10px;
  font-size: 0.84rem;
  outline: none;
  color: #0f172a;
  background: #ffffff;
  transition: border-color 0.12s ease, box-shadow 0.12s ease;
}

.field-input:focus {
  border-color: #2563eb;
  box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.12);
}

.field-input:disabled {
  background: #f9fafb;
  color: #9ca3af;
  cursor: not-allowed;
}

/* ── 에러 메시지 ─────────────────────────────────────────── */
.error-msg {
  margin: 0;
  padding: 8px 10px;
  border-radius: 6px;
  background: #fef2f2;
  border: 1px solid #fecaca;
  color: #dc2626;
  font-size: 0.78rem;
}

/* ── 체크박스 + 링크 행 ──────────────────────────────────── */
.field-row.between {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-top: 2px;
}

.checkbox {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 0.76rem;
  color: #4b5563;
  cursor: pointer;
}

.checkbox input {
  width: 14px;
  height: 14px;
  accent-color: #2563eb;
}

.link-btn {
  border: none;
  background: transparent;
  font-size: 0.76rem;
  color: #2563eb;
  cursor: pointer;
  padding: 0;
}

.link-btn:hover {
  text-decoration: underline;
}

/* ── 로그인 버튼 ─────────────────────────────────────────── */
.login-btn {
  margin-top: 4px;
  border-radius: 999px;
  border: 1px solid #2563eb;
  background: #2563eb;
  color: #f9fafb;
  font-size: 0.86rem;
  font-weight: 600;
  padding: 9px 0;
  cursor: pointer;
  box-shadow: 0 8px 18px rgba(37, 99, 235, 0.3);
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  transition: background 0.12s ease, box-shadow 0.12s ease, transform 0.06s ease;
}

.login-btn:hover:not(:disabled) {
  background: #1d4ed8;
  box-shadow: 0 10px 22px rgba(37, 99, 235, 0.4);
  transform: translateY(-1px);
}

.login-btn:active:not(:disabled) {
  transform: translateY(0);
}

.login-btn:disabled {
  opacity: 0.65;
  cursor: not-allowed;
}

.btn-spinner {
  width: 14px;
  height: 14px;
  border: 2px solid rgba(255, 255, 255, 0.35);
  border-top-color: #fff;
  border-radius: 50%;
  animation: spin 0.6s linear infinite;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

/* ── 구분선 ─────────────────────────────────────────────── */
.divider-row {
  display: flex;
  align-items: center;
  gap: 10px;
  margin: 6px 0 2px;
}

.divider-line {
  flex: 1;
  height: 1px;
  background: #f3f4f6;
}

.divider-text {
  font-size: 0.72rem;
  color: #9ca3af;
}

/* ── 소셜 로그인 버튼 ────────────────────────────────────── */
.social-btn {
  border-radius: 999px;
  border: 1px solid #d1d5db;
  font-size: 0.82rem;
  font-weight: 600;
  padding: 9px 0;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  transition: filter 0.12s ease, transform 0.06s ease;
}

.social-btn:active:not(:disabled) {
  transform: translateY(0);
}

.social-btn:hover:not(:disabled) {
  filter: brightness(0.96);
  transform: translateY(-1px);
}

.social-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.social-icon {
  width: 18px;
  height: 18px;
  flex-shrink: 0;
}

.kakao-btn {
  background: #FEE500;
  border-color: #FEE500;
  color: #3A1D1D;
}

.google-btn {
  background: #ffffff;
  border-color: #d1d5db;
  color: #374151;
}

/* ── 회원가입 링크 ───────────────────────────────────────── */
.signup-row {
  margin: 16px 0 0;
  padding-top: 16px;
  border-top: 1px solid #f3f4f6;
  text-align: center;
  font-size: 0.78rem;
  color: #6b7280;
}

.signup-link {
  color: #2563eb;
  font-weight: 500;
  text-decoration: none;
  margin-left: 4px;
}

.signup-link:hover {
  text-decoration: underline;
}

/* ── 하단 태그라인 ──────────────────────────────────────── */
.tagline {
  text-align: center;
  padding: 0 8px;
}

.tagline-headline {
  margin: 0 0 6px;
  font-size: 0.9rem;
  font-weight: 600;
  letter-spacing: -0.02em;
  color: #374151;
}

.tagline-sub {
  margin: 0;
  font-size: 0.76rem;
  color: #9ca3af;
  line-height: 1.6;
}

.nowrap {
  white-space: nowrap;
}
</style>
