<!-- src/components/WorkspaceFormModal.vue -->
<template>
  <div class="modal-backdrop" @click.self="$emit('close')">
    <div class="modal">
      <div class="modal-header">
        <h3 class="modal-title">{{ isEdit ? '워크스페이스 수정' : '새 워크스페이스' }}</h3>
        <button class="close-btn" @click="$emit('close')">
          <svg viewBox="0 0 20 20" fill="currentColor" width="16" height="16">
            <path d="M6.28 5.22a.75.75 0 00-1.06 1.06L8.94 10l-3.72 3.72a.75.75 0 101.06 1.06L10 11.06l3.72 3.72a.75.75 0 101.06-1.06L11.06 10l3.72-3.72a.75.75 0 00-1.06-1.06L10 8.94 6.28 5.22z" />
          </svg>
        </button>
      </div>

      <form class="modal-body" @submit.prevent="handleSubmit">
        <!-- Name -->
        <div class="field">
          <label class="field-label">이름 <span class="required">*</span></label>
          <input
            v-model="form.name"
            class="field-input"
            type="text"
            placeholder="예: 백엔드팀"
            :class="{ error: errors.name }"
            @input="errors.name = ''"
          />
          <p v-if="errors.name" class="field-error">{{ errors.name }}</p>
        </div>

        <!-- Description -->
        <div class="field">
          <label class="field-label">설명</label>
          <textarea
            v-model="form.description"
            class="field-input field-textarea"
            placeholder="워크스페이스에 대한 간략한 설명"
            rows="3"
          />
        </div>

        <!-- Environment -->
        <div class="field">
          <label class="field-label">환경 <span class="required">*</span></label>
          <select v-model="form.environment" class="field-input">
            <option value="DEVELOPMENT">Development</option>
            <option value="STAGING">Staging</option>
            <option value="PRODUCTION">Production</option>
          </select>
        </div>

        <!-- Approval Policy -->
        <div class="field">
          <label class="field-label">승인 정책</label>
          <div class="radio-group">
            <label class="radio-label">
              <input type="radio" v-model="form.approvalPolicy" value="AUTO" />
              <span class="radio-text">
                <strong>자동 승인</strong>
                <span class="radio-desc">Migration을 바로 실행 가능</span>
              </span>
            </label>
            <label class="radio-label">
              <input type="radio" v-model="form.approvalPolicy" value="MANUAL" />
              <span class="radio-text">
                <strong>수동 승인</strong>
                <span class="radio-desc">운영자가 Migration 검토 후 승인</span>
              </span>
            </label>
          </div>
        </div>

        <!-- Error -->
        <p v-if="submitError" class="submit-error">{{ submitError }}</p>

        <!-- Actions -->
        <div class="modal-actions">
          <button type="button" class="btn-cancel" @click="$emit('close')">취소</button>
          <button type="submit" class="btn-submit" :disabled="isSubmitting">
            <span v-if="isSubmitting" class="btn-spinner" />
            {{ isEdit ? '수정' : '생성' }}
          </button>
        </div>
      </form>
    </div>
  </div>
</template>

<script setup lang="ts">
import { reactive, ref } from 'vue';
import type { Workspace, WorkspaceEnvironment, ApprovalPolicy } from '@/api/dtmsApi';

interface Props {
  initial?: Workspace | null;
}

const props = withDefaults(defineProps<Props>(), { initial: null });

const emit = defineEmits<{
  close: [];
  saved: [workspace: Workspace];
}>();

const isEdit = !!props.initial;

const form = reactive({
  name: props.initial?.name ?? '',
  description: props.initial?.description ?? '',
  environment: (props.initial?.environment ?? 'DEVELOPMENT') as WorkspaceEnvironment,
  approvalPolicy: (props.initial?.approvalPolicy ?? 'AUTO') as ApprovalPolicy,
});

const errors = reactive({ name: '' });
const submitError = ref('');
const isSubmitting = ref(false);

function validate() {
  let valid = true;
  if (!form.name.trim()) {
    errors.name = '이름을 입력해주세요.';
    valid = false;
  }
  return valid;
}

async function handleSubmit() {
  if (!validate()) return;

  isSubmitting.value = true;
  submitError.value = '';

  const payload = {
    name: form.name.trim(),
    description: form.description.trim() || undefined,
    environment: form.environment,
    approvalPolicy: form.approvalPolicy,
  };

  // 실제 API 호출은 부모(WorkspaceListView)에서 store를 통해 처리
  emit('saved', payload as unknown as Workspace);
  isSubmitting.value = false;
}
</script>

<style scoped>
.modal-backdrop {
  position: fixed;
  inset: 0;
  background: rgba(15, 23, 42, 0.35);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 50;
  backdrop-filter: blur(2px);
}

.modal {
  background: #ffffff;
  border: 1px solid rgba(148, 163, 184, 0.24);
  border-radius: 12px;
  width: 100%;
  max-width: 480px;
  margin: 16px;
  box-shadow: 0 20px 40px rgba(15, 23, 42, 0.12);
}

.modal-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 20px 24px 0;
}

.modal-title {
  margin: 0;
  font-size: 1rem;
  font-weight: 600;
  color: #0f172a;
}

.close-btn {
  background: none;
  border: none;
  cursor: pointer;
  color: #9ca3af;
  padding: 2px;
  display: flex;
  align-items: center;
  border-radius: 4px;
  transition: color 0.1s ease;
}

.close-btn:hover {
  color: #374151;
}

.modal-body {
  padding: 20px 24px 24px;
  display: flex;
  flex-direction: column;
  gap: 16px;
}

/* ── 필드 ── */
.field {
  display: flex;
  flex-direction: column;
  gap: 5px;
}

.field-label {
  font-size: 0.82rem;
  font-weight: 500;
  color: #374151;
}

.required {
  color: #dc2626;
}

.field-input {
  padding: 8px 12px;
  border: 1px solid #d1d5db;
  border-radius: 6px;
  font-size: 0.84rem;
  color: #0f172a;
  background: #ffffff;
  outline: none;
  transition: border-color 0.12s ease;
  font-family: inherit;
  width: 100%;
  box-sizing: border-box;
}

.field-input:focus {
  border-color: #2563eb;
}

.field-input.error {
  border-color: #dc2626;
}

.field-textarea {
  resize: vertical;
  min-height: 72px;
}

.field-error {
  margin: 0;
  font-size: 0.76rem;
  color: #dc2626;
}

/* ── 라디오 ── */
.radio-group {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.radio-label {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  padding: 10px 12px;
  border: 1px solid #e5e7eb;
  border-radius: 6px;
  cursor: pointer;
  transition: border-color 0.12s ease, background 0.12s ease;
}

.radio-label:has(input:checked) {
  border-color: #2563eb;
  background: #eff6ff;
}

.radio-label input {
  margin-top: 2px;
  accent-color: #2563eb;
  cursor: pointer;
}

.radio-text {
  display: flex;
  flex-direction: column;
  gap: 1px;
}

.radio-text strong {
  font-size: 0.84rem;
  font-weight: 500;
  color: #111827;
}

.radio-desc {
  font-size: 0.76rem;
  color: #6b7280;
}

/* ── 에러 / 액션 ── */
.submit-error {
  margin: 0;
  font-size: 0.8rem;
  color: #dc2626;
  background: #fef2f2;
  border: 1px solid #fecaca;
  border-radius: 6px;
  padding: 8px 12px;
}

.modal-actions {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
  padding-top: 4px;
}

.btn-cancel {
  padding: 7px 16px;
  border: 1px solid #d1d5db;
  border-radius: 6px;
  background: #ffffff;
  color: #374151;
  font-size: 0.84rem;
  font-weight: 500;
  cursor: pointer;
  transition: background 0.1s ease;
}

.btn-cancel:hover {
  background: #f9fafb;
}

.btn-submit {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 7px 20px;
  border: none;
  border-radius: 6px;
  background: #2563eb;
  color: #ffffff;
  font-size: 0.84rem;
  font-weight: 500;
  cursor: pointer;
  transition: background 0.1s ease;
}

.btn-submit:hover:not(:disabled) {
  background: #1d4ed8;
}

.btn-submit:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.btn-spinner {
  width: 14px;
  height: 14px;
  border-radius: 50%;
  border: 2px solid rgba(255, 255, 255, 0.4);
  border-top-color: #ffffff;
  animation: spin 0.7s linear infinite;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}
</style>
