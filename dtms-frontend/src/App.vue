<script setup lang="ts">
import { ref } from 'vue'

type Column = {
  name: string
  type: string
  nullable: boolean
}

type TableModel = {
  name: string
  columns: Column[]
}

const tables = ref<TableModel[]>([
  {
    name: 'users',
    columns: [
      { name: 'id', type: 'BIGINT', nullable: false },
      { name: 'email', type: 'VARCHAR(255)', nullable: false },
      { name: 'created_at', type: 'DATETIME', nullable: false }
    ]
  },
  {
    name: 'orders',
    columns: [
      { name: 'id', type: 'BIGINT', nullable: false },
      { name: 'user_id', type: 'BIGINT', nullable: false },
      { name: 'amount', type: 'INT', nullable: false }
    ]
  }
])

const selectedTable = ref<TableModel | null>(tables.value[0])

function selectTable(table: TableModel) {
  selectedTable.value = table
}

function generateDDL() {
  if (!selectedTable.value) return ''
  const t = selectedTable.value
  const cols = t.columns
    .map(
      (c) =>
        `  ${c.name} ${c.type} ${c.nullable ? '' : 'NOT NULL'}`
    )
    .join(',\n')

  return `CREATE TABLE ${t.name} (\n${cols}\n);`
}
</script>

<template>
  <div class="app-container">
    <header class="header">
      <h1>DTMS (DB Total Management System)</h1>
      <p class="subtitle">
        간단한 ERD & DDL 미리보기 테스트 화면
      </p>
    </header>

    <main class="main">
      <!-- 좌측: 테이블 목록 -->
      <aside class="sidebar">
        <h2>Tables</h2>
        <ul>
          <li
            v-for="table in tables"
            :key="table.name"
            :class="{ active: selectedTable?.name === table.name }"
            @click="selectTable(table)"
          >
            {{ table.name }}
          </li>
        </ul>
      </aside>

      <!-- 중앙: ERD 비슷한 구조 (아주 단순 버전) -->
      <section class="erd-panel">
        <h2>Table Detail</h2>
        <div v-if="selectedTable" class="table-card">
          <h3>{{ selectedTable.name }}</h3>
          <table>
            <thead>
              <tr>
                <th>Column</th>
                <th>Type</th>
                <th>Nullable</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="col in selectedTable.columns" :key="col.name">
                <td>{{ col.name }}</td>
                <td>{{ col.type }}</td>
                <td>{{ col.nullable ? 'YES' : 'NO' }}</td>
              </tr>
            </tbody>
          </table>
        </div>
        <div v-else class="empty-state">
          테이블을 선택하세요.
        </div>
      </section>

      <!-- 우측: DDL 미리보기 -->
      <section class="ddl-panel">
        <h2>DDL Preview</h2>
        <pre class="ddl-code">
{{ generateDDL() }}
        </pre>
      </section>
    </main>
  </div>
</template>

<style scoped>
.app-container {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  font-family: system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI',
    sans-serif;
}

.header {
  padding: 16px 24px;
  border-bottom: 1px solid #e5e7eb;
  background: #0f172a;
  color: #f9fafb;
}

.header h1 {
  margin: 0;
  font-size: 20px;
}

.subtitle {
  margin: 4px 0 0;
  font-size: 12px;
  color: #9ca3af;
}

.main {
  flex: 1;
  display: grid;
  grid-template-columns: 220px 1.2fr 1fr;
  gap: 16px;
  padding: 16px;
  background: #f3f4f6;
}

/* Sidebar */
.sidebar {
  background: #ffffff;
  border-radius: 8px;
  padding: 12px;
  box-shadow: 0 1px 2px rgba(15, 23, 42, 0.08);
  font-size: 14px;
}

.sidebar h2 {
  margin-top: 0;
  font-size: 14px;
  margin-bottom: 8px;
}

.sidebar ul {
  list-style: none;
  padding: 0;
  margin: 0;
}

.sidebar li {
  padding: 6px 8px;
  border-radius: 4px;
  cursor: pointer;
}

.sidebar li:hover {
  background: #f3f4f6;
}

.sidebar li.active {
  background: #0f172a;
  color: #f9fafb;
}

/* ERD panel */
.erd-panel {
  background: #ffffff;
  border-radius: 8px;
  padding: 12px;
  box-shadow: 0 1px 2px rgba(15, 23, 42, 0.08);
}

.erd-panel h2 {
  margin-top: 0;
  font-size: 14px;
}

.table-card h3 {
  margin-top: 0;
  font-size: 16px;
}

.table-card table {
  width: 100%;
  border-collapse: collapse;
  font-size: 13px;
}

.table-card th,
.table-card td {
  border: 1px solid #e5e7eb;
  padding: 4px 6px;
  text-align: left;
}

.table-card th {
  background: #f9fafb;
}

.empty-state {
  font-size: 13px;
  color: #6b7280;
}

/* DDL panel */
.ddl-panel {
  background: #ffffff;
  border-radius: 8px;
  padding: 12px;
  box-shadow: 0 1px 2px rgba(15, 23, 42, 0.08);
  font-size: 13px;
}

.ddl-panel h2 {
  margin-top: 0;
  font-size: 14px;
}

.ddl-code {
  background: #0b1020;
  color: #e5e7eb;
  border-radius: 6px;
  padding: 8px;
  overflow-x: auto;
  font-family: 'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, Monaco,
    Consolas, 'Liberation Mono', 'Courier New', monospace;
  font-size: 12px;
}
</style>
