<!-- src/components/ProjectFormModal.vue -->
<template>
  <div class="backdrop" @mousedown.self="$emit('close')">
    <div class="modal">
      <!-- 헤더 -->
      <div class="modal-header">
        <h2 class="modal-title">{{ isEditMode ? '프로젝트 수정' : '새 프로젝트 만들기' }}</h2>
        <button class="close-btn" @click="$emit('close')">
          <svg viewBox="0 0 20 20" fill="currentColor" width="18" height="18">
            <path d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z"/>
          </svg>
        </button>
      </div>

      <div class="modal-body">
        <!-- 기본 정보 -->
        <section class="section">
          <h3 class="section-title">기본 정보</h3>

          <div class="field">
            <label class="label">프로젝트 이름 <span class="required">*</span></label>
            <input
              v-model="form.name"
              class="input"
              :class="{ 'input-error': errors.name }"
              placeholder="예: User Service DB"
              maxlength="64"
            />
            <span v-if="errors.name" class="error-msg">{{ errors.name }}</span>
          </div>

          <div class="field">
            <label class="label">설명 <span class="optional">(선택)</span></label>
            <textarea
              v-model="form.description"
              class="input textarea"
              placeholder="프로젝트에 대한 간략한 설명"
              rows="2"
            />
          </div>

          <div v-if="!isEditMode && workspaces.length > 0" class="field">
            <label class="label">워크스페이스 <span class="optional">(선택)</span></label>
            <select v-model="form.workspaceId" class="input select">
              <option :value="undefined">선택 안 함</option>
              <option v-for="ws in workspaces" :key="ws.workspaceId" :value="ws.workspaceId">
                {{ ws.name }}
              </option>
            </select>
          </div>
        </section>

        <!-- DB 연결 정보 -->
        <section class="section">
          <h3 class="section-title">DB 연결 정보</h3>

          <div class="field">
            <label class="label">DB 타입 <span class="required">*</span></label>
            <div class="db-type-group">
              <button
                type="button"
                class="db-type-btn"
                :class="{ active: form.dbType === 'MYSQL' }"
                @click="selectDbType('MYSQL')"
              >
                MySQL
              </button>
              <button
                type="button"
                class="db-type-btn"
                :class="{ active: form.dbType === 'POSTGRES' }"
                @click="selectDbType('POSTGRES')"
              >
                PostgreSQL
              </button>
            </div>
          </div>

          <div class="field-row">
            <div class="field field-grow">
              <label class="label">Host <span class="required">*</span></label>
              <input
                v-model="form.host"
                class="input"
                :class="{ 'input-error': errors.host }"
                placeholder="localhost"
              />
              <span v-if="errors.host" class="error-msg">{{ errors.host }}</span>
            </div>
            <div class="field field-port">
              <label class="label">Port</label>
              <input
                v-model.number="form.port"
                class="input"
                type="number"
                min="1"
                max="65535"
              />
            </div>
          </div>

          <div class="field">
            <label class="label">Database Name <span class="required">*</span></label>
            <input
              v-model="form.databaseName"
              class="input"
              :class="{ 'input-error': errors.databaseName }"
              placeholder="예: user_service"
            />
            <span v-if="errors.databaseName" class="error-msg">{{ errors.databaseName }}</span>
          </div>

          <div class="field-row">
            <div class="field field-grow">
              <label class="label">Username</label>
              <input v-model="form.username" class="input" placeholder="dtms_user" />
            </div>
            <div class="field field-grow">
              <label class="label">Password</label>
              <input v-model="form.password" class="input" type="password" placeholder="••••••••" />
            </div>
          </div>
        </section>
      </div>

      <!-- 에러 배너 -->
      <div v-if="submitError" class="error-banner">{{ submitError }}</div>

      <!-- 액션 -->
      <div class="modal-footer">
        <button class="btn-cancel" @click="$emit('close')" :disabled="loading">취소</button>
        <button class="btn-submit" @click="submit" :disabled="loading">
          <span v-if="loading" class="btn-spinner" />
          {{ loading ? (isEditMode ? '저장 중...' : '생성 중...') : (isEditMode ? '저장' : '생성') }}
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue';
import { useProjectStore } from '@/stores/project';
import { useWorkspaceStore } from '@/stores/workspace';
import type { Project } from '@/api/dtmsApi';

const props = defineProps<{
  editTarget?: Project;
}>();

const emit = defineEmits<{
  (e: 'close'): void;
  (e: 'created', project: Project): void;
  (e: 'updated', project: Project): void;
}>();

const projectStore = useProjectStore();
const workspaceStore = useWorkspaceStore();

const isEditMode = computed(() => !!props.editTarget);
const workspaces = computed(() => workspaceStore.workspaces);

const form = ref({
  name: '',
  description: '',
  workspaceId: undefined as number | undefined,
  dbType: 'MYSQL' as 'MYSQL' | 'POSTGRES',
  host: 'localhost',
  port: 3306,
  databaseName: '',
  username: '',
  password: '',
});

const errors = ref({ name: '', host: '', databaseName: '' });
const loading = ref(false);
const submitError = ref('');

function selectDbType(type: 'MYSQL' | 'POSTGRES') {
  form.value.dbType = type;
  form.value.port = type === 'MYSQL' ? 3306 : 5432;
}

function validate(): boolean {
  errors.value = { name: '', host: '', databaseName: '' };
  let ok = true;
  if (!form.value.name.trim()) {
    errors.value.name = '프로젝트 이름을 입력하세요.';
    ok = false;
  }
  if (!form.value.host.trim()) {
    errors.value.host = 'Host를 입력하세요.';
    ok = false;
  }
  if (!form.value.databaseName.trim()) {
    errors.value.databaseName = '데이터베이스 이름을 입력하세요.';
    ok = false;
  }
  return ok;
}

const submit = async () => {
  if (!validate()) return;
  loading.value = true;
  submitError.value = '';
  try {
    const dbConnection = {
      dbType: form.value.dbType,
      host: form.value.host.trim(),
      port: form.value.port,
      databaseName: form.value.databaseName.trim(),
      username: form.value.username.trim(),
      password: form.value.password,
    };

    if (isEditMode.value && props.editTarget) {
      await projectStore.editProject(props.editTarget.id, {
        name: form.value.name.trim(),
        description: form.value.description.trim() || undefined,
        dbConnection,
      });
      const updated = projectStore.projects.find((p) => p.id === props.editTarget!.id)!;
      emit('updated', updated);
    } else {
      const project = await projectStore.addProject({
        name: form.value.name.trim(),
        description: form.value.description.trim() || undefined,
        workspaceId: form.value.workspaceId,
        dbConnection,
      });
      emit('created', project);
    }
  } catch (e: any) {
    submitError.value = e.response?.data?.message ?? (isEditMode.value ? '수정에 실패했습니다.' : '생성에 실패했습니다.');
  } finally {
    loading.value = false;
  }
};

onMounted(async () => {
  // 편집 모드: 기존 값 채우기
  if (props.editTarget) {
    const p = props.editTarget;
    form.value.name = p.name;
    form.value.description = p.description ?? '';
    form.value.dbType = p.dbConnection.dbType;
    form.value.host = p.dbConnection.host;
    form.value.port = p.dbConnection.port;
    form.value.databaseName = p.dbConnection.databaseName;
    form.value.username = p.dbConnection.username;
    form.value.password = '';
  }
  // 워크스페이스 목록 로드 (아직 안 불렀을 경우)
  if (workspaceStore.workspaces.length === 0) {
    await workspaceStore.loadWorkspaces();
  }
});
</script>

<style scoped>
.backdrop {
  position: fixed;
  inset: 0;
  background: rgba(15, 23, 42, 0.45);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 200;
  padding: 16px;
}

.modal {
  background: #ffffff;
  border-radius: 12px;
  width: 100%;
  max-width: 540px;
  max-height: 90vh;
  display: flex;
  flex-direction: column;
  box-shadow: 0 20px 60px rgba(15, 23, 42, 0.18);
  font-family: "Pretendard", "Noto Sans KR", -apple-system, BlinkMacSystemFont, sans-serif;
}

/* 헤더 */
.modal-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 20px 24px 16px;
  border-bottom: 1px solid #f1f5f9;
}

.modal-title {
  margin: 0;
  font-size: 1.05rem;
  font-weight: 600;
  color: #0f172a;
}

.close-btn {
  background: none;
  border: none;
  cursor: pointer;
  color: #9ca3af;
  padding: 4px;
  border-radius: 4px;
  display: flex;
  align-items: center;
  transition: color 0.12s;
}

.close-btn:hover {
  color: #374151;
}

/* 바디 */
.modal-body {
  overflow-y: auto;
  padding: 20px 24px;
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.section {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.section-title {
  margin: 0;
  font-size: 0.78rem;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  color: #6b7280;
  padding-bottom: 8px;
  border-bottom: 1px solid #f3f4f6;
}

/* 필드 */
.field {
  display: flex;
  flex-direction: column;
  gap: 5px;
}

.field-row {
  display: flex;
  gap: 12px;
}

.field-grow {
  flex: 1;
}

.field-port {
  width: 100px;
  flex-shrink: 0;
}

.label {
  font-size: 0.82rem;
  font-weight: 500;
  color: #374151;
}

.required {
  color: #ef4444;
  margin-left: 2px;
}

.optional {
  color: #9ca3af;
  font-weight: 400;
}

.input {
  padding: 8px 11px;
  border: 1px solid #d1d5db;
  border-radius: 7px;
  font-size: 0.86rem;
  color: #0f172a;
  outline: none;
  transition: border-color 0.12s, box-shadow 0.12s;
  background: #ffffff;
  font-family: inherit;
  box-sizing: border-box;
  width: 100%;
}

.input:focus {
  border-color: #2563eb;
  box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.1);
}

.input-error {
  border-color: #ef4444;
}

.input-error:focus {
  border-color: #ef4444;
  box-shadow: 0 0 0 3px rgba(239, 68, 68, 0.1);
}

.textarea {
  resize: vertical;
  min-height: 58px;
}

.select {
  cursor: pointer;
}

.error-msg {
  font-size: 0.75rem;
  color: #ef4444;
}

/* DB 타입 토글 */
.db-type-group {
  display: flex;
  gap: 8px;
}

.db-type-btn {
  flex: 1;
  padding: 8px;
  border: 1px solid #d1d5db;
  border-radius: 7px;
  background: #ffffff;
  font-size: 0.84rem;
  font-weight: 500;
  color: #6b7280;
  cursor: pointer;
  transition: all 0.12s;
}

.db-type-btn:hover {
  border-color: #93c5fd;
  color: #2563eb;
}

.db-type-btn.active {
  border-color: #2563eb;
  background: #eff6ff;
  color: #2563eb;
}

/* 에러 배너 */
.error-banner {
  margin: 0 24px;
  padding: 10px 14px;
  background: #fef2f2;
  border: 1px solid #fecaca;
  border-radius: 7px;
  font-size: 0.82rem;
  color: #dc2626;
}

/* 푸터 */
.modal-footer {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
  padding: 16px 24px 20px;
  border-top: 1px solid #f1f5f9;
}

.btn-cancel {
  padding: 8px 18px;
  border: 1px solid #e5e7eb;
  border-radius: 7px;
  background: #ffffff;
  font-size: 0.86rem;
  font-weight: 500;
  color: #374151;
  cursor: pointer;
  transition: background 0.12s;
}

.btn-cancel:hover:not(:disabled) {
  background: #f9fafb;
}

.btn-cancel:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.btn-submit {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  padding: 8px 20px;
  border: none;
  border-radius: 7px;
  background: #2563eb;
  font-size: 0.86rem;
  font-weight: 500;
  color: #ffffff;
  cursor: pointer;
  transition: background 0.12s;
}

.btn-submit:hover:not(:disabled) {
  background: #1d4ed8;
}

.btn-submit:disabled {
  opacity: 0.65;
  cursor: not-allowed;
}

.btn-spinner {
  width: 14px;
  height: 14px;
  border-radius: 50%;
  border: 2px solid rgba(255, 255, 255, 0.35);
  border-top-color: #ffffff;
  animation: spin 0.7s linear infinite;
  flex-shrink: 0;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}
</style>
