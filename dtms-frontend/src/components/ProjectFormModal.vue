<!-- src/components/ProjectFormModal.vue -->
<template>
  <div class="backdrop">
    <div class="modal">
      <h2>새 프로젝트 만들기</h2>

      <div class="field">
        <label>프로젝트 이름</label>
        <input v-model="name" />
      </div>

      <div class="field">
        <label>설명 (선택)</label>
        <textarea v-model="description" />
      </div>

      <h3>DB 연결 정보</h3>

      <div class="field">
        <label>DB 타입</label>
        <select v-model="dbType">
          <option value="MYSQL">MySQL</option>
          <option value="POSTGRES">PostgreSQL</option>
        </select>
      </div>

      <div class="field">
        <label>Host</label>
        <input v-model="host" />
      </div>

      <div class="field">
        <label>Port</label>
        <input v-model.number="port" type="number" />
      </div>

      <div class="field">
        <label>Database Name</label>
        <input v-model="databaseName" />
      </div>

      <div class="field">
        <label>Username</label>
        <input v-model="username" />
      </div>

      <div class="field">
        <label>Password</label>
        <input v-model="password" type="password" />
      </div>

      <div class="actions">
        <button @click="$emit('close')">취소</button>
        <button @click="submit" :disabled="loading">
          {{ loading ? "생성 중..." : "생성" }}
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from "vue";
import { createProject } from "../api/dtmsApi";

const emit = defineEmits<{
  (e: "close"): void;
  (e: "created"): void;
}>();

const name = ref("");
const description = ref("");
const dbType = ref<"MYSQL" | "POSTGRES">("MYSQL");
const host = ref("localhost");
const port = ref(3306);
const databaseName = ref("");
const username = ref("");
const password = ref("");

const loading = ref(false);

const submit = async () => {
  if (!name.value) return alert("프로젝트 이름을 입력하세요.");
  loading.value = true;
  try {
    await createProject({
      name: name.value,
      description: description.value,
      dbConnection: {
        dbType: dbType.value,
        host: host.value,
        port: port.value,
        databaseName: databaseName.value,
        username: username.value,
        password: password.value,
      },
    });
    emit("created");
  } catch (e: any) {
    alert("생성 실패: " + (e?.message ?? e));
  } finally {
    loading.value = false;
  }
};
</script>

<style scoped>
.backdrop {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.35);
  display: flex;
  justify-content: center;
  align-items: center;
}
.modal {
  background: white;
  padding: 20px;
  width: 480px;
  max-width: 100%;
  border-radius: 8px;
}
.field {
  margin-top: 10px;
  display: flex;
  flex-direction: column;
}
.field label {
  font-size: 13px;
  margin-bottom: 4px;
}
.actions {
  display: flex;
  justify-content: flex-end;
  margin-top: 16px;
  gap: 8px;
}
</style>
