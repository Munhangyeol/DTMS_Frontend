<!-- src/views/LoginView.vue -->
<template>
  <div class="login-page">
    <div class="login-inner">
      <section class="login-left">
        <div class="logo-row">
          <div class="logo-mark">DT</div>
          <div class="logo-text">
            <div class="logo-title">DTMS</div>
            <div class="logo-sub">Database Total Management System</div>
          </div>
        </div>

        <h1 class="headline">
          조직의 DB 스키마, <br />
          한 번에 정리하는 방법
        </h1>
        <p class="headline-sub">
          서비스별 스키마와 마이그레이션 이력을 한 곳에서 관리하고,<br />
          변경 사항을 안전하게 배포하세요.
        </p>
      </section>

      <section class="login-card">
        <h2 class="card-title">워크스페이스 로그인</h2>
        <p class="card-subtitle">
          회사 이메일로 로그인하고 프로젝트를 계속 이어서 작업하세요.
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
            <span class="divider-text">또는</span>
            <span class="divider-line"></span>
          </div>

          <button type="button" class="sso-btn" :disabled="loading">
            SSO로 로그인 (SAML / OAuth)
          </button>
        </form>
      </section>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import { login } from '@/api/dtmsApi';

const router = useRouter();
const route = useRoute();

const email = ref('');
const password = ref('');
const remember = ref(true);
const errorMsg = ref('');
const loading = ref(false);

const onSubmit = async () => {
  errorMsg.value = '';
  loading.value = true;

  try {
    await login({ email: email.value.trim(), password: password.value });

    const redirect = route.query.redirect as string | undefined;
    if (redirect) {
      router.push(redirect);
    } else {
      router.push({ name: 'projectList' });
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
.login-page {
  min-height: 100vh;
  background: radial-gradient(circle at top, #e5edff 0, #f9fafb 45%, #f9fafb 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  font-family: "Pretendard", "Noto Sans KR", -apple-system, BlinkMacSystemFont,
    "Segoe UI", system-ui, sans-serif;
  color: #0f172a;
}

.login-inner {
  max-width: 1040px;
  width: 100%;
  padding: 32px 32px;
  display: grid;
  grid-template-columns: minmax(0, 1.2fr) minmax(0, 1fr);
  gap: 40px;
  align-items: center;
}

/* 왼쪽 영역 */
.login-left {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.logo-row {
  display: flex;
  align-items: center;
  gap: 10px;
}

.logo-mark {
  width: 32px;
  height: 32px;
  border-radius: 10px;
  background: linear-gradient(135deg, #111827, #1f2937);
  color: #e5e7eb;
  font-size: 0.85rem;
  font-weight: 700;
  display: flex;
  align-items: center;
  justify-content: center;
}

.logo-text {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.logo-title {
  font-size: 0.96rem;
  font-weight: 700;
  letter-spacing: -0.03em;
}

.logo-sub {
  font-size: 0.72rem;
  color: #9ca3af;
}

.headline {
  margin: 14px 0 0;
  font-size: 1.7rem;
  line-height: 1.35;
  letter-spacing: -0.04em;
}

.headline-sub {
  margin: 6px 0 0;
  font-size: 0.9rem;
  color: #6b7280;
  line-height: 1.6;
}

/* 로그인 카드 */
.login-card {
  background: #ffffff;
  border-radius: 18px;
  border: 1px solid rgba(148, 163, 184, 0.25);
  box-shadow: 0 18px 45px rgba(15, 23, 42, 0.12);
  padding: 22px 24px 24px;
}

.card-title {
  margin: 0;
  font-size: 1.05rem;
  font-weight: 600;
  letter-spacing: -0.02em;
}

.card-subtitle {
  margin: 6px 0 16px;
  font-size: 0.8rem;
  color: #6b7280;
}

.login-form {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.field {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.field-label {
  font-size: 0.8rem;
  color: #4b5563;
}

.field-input {
  border-radius: 10px;
  border: 1px solid #d1d5db;
  padding: 8px 10px;
  font-size: 0.84rem;
  outline: none;
}

.field-input:focus {
  border-color: #2563eb;
  box-shadow: 0 0 0 1px rgba(37, 99, 235, 0.35);
}

.field-input:disabled {
  background: #f9fafb;
  color: #9ca3af;
}

.error-msg {
  margin: 0;
  padding: 8px 10px;
  border-radius: 8px;
  background: #fef2f2;
  border: 1px solid #fecaca;
  color: #dc2626;
  font-size: 0.8rem;
}

.field-row.between {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-top: 2px;
  margin-bottom: 4px;
}

.checkbox {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 0.76rem;
  color: #4b5563;
}

.checkbox input {
  width: 14px;
  height: 14px;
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

.login-btn {
  margin-top: 4px;
  border-radius: 999px;
  border: 1px solid #1d4ed8;
  background: #1d4ed8;
  color: #f9fafb;
  font-size: 0.86rem;
  font-weight: 600;
  padding: 8px 0;
  cursor: pointer;
  box-shadow: 0 12px 22px rgba(37, 99, 235, 0.3);
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
}

.login-btn:hover:not(:disabled) {
  background: #1e40af;
}

.login-btn:disabled {
  opacity: 0.7;
  cursor: not-allowed;
}

.btn-spinner {
  width: 14px;
  height: 14px;
  border: 2px solid rgba(255, 255, 255, 0.4);
  border-top-color: #fff;
  border-radius: 50%;
  animation: spin 0.6s linear infinite;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

/* 구분선 */
.divider-row {
  display: flex;
  align-items: center;
  gap: 8px;
  margin: 10px 0 4px;
}

.divider-line {
  flex: 1;
  height: 1px;
  background: #e5e7eb;
}

.divider-text {
  font-size: 0.72rem;
  color: #9ca3af;
}

/* SSO 버튼 */
.sso-btn {
  border-radius: 999px;
  border: 1px solid #d1d5db;
  background: #f9fafb;
  font-size: 0.8rem;
  padding: 7px 0;
  cursor: pointer;
  color: #111827;
}

.sso-btn:hover:not(:disabled) {
  background: #f3f4f6;
}

.sso-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

/* 반응형 */
@media (max-width: 840px) {
  .login-inner {
    grid-template-columns: minmax(0, 1fr);
    padding: 24px 20px;
    gap: 24px;
  }

  .login-left {
    order: 2;
  }

  .login-card {
    order: 1;
  }

  .headline {
    font-size: 1.4rem;
  }
}
</style>
