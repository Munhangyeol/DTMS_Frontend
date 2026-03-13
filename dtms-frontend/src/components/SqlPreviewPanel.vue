<!-- src/components/SqlPreviewPanel.vue -->
<template>
  <div>
    <h3>DDL 미리보기</h3>
    <textarea readonly :value="ddl" class="sql-box" />
  </div>
</template>

<script setup lang="ts">
const props = defineProps<{
  ddl: string;
}>();
</script>

<style scoped>
.sql-box {
  width: 100%;
  height: 400px;
  font-family: monospace;
  font-size: 12px;
  white-space: pre;
}
</style>
