<template>
  <div class="erd-wrapper">
    <div class="toolbar">
      <button @click="addTable">+ 테이블 추가</button>
      <button class="rel-btn" @click="openRelationModal">
        관계 생성
      </button>
      <button class="rel-btn" @click="autoLayout">
        자동 배치
      </button>

      <!-- 🔍 줌 컨트롤 -->
      <div class="zoom-group">
        <button class="zoom-btn" @click="changeZoom(-0.1)">−</button>
        <span class="zoom-label">{{ Math.round(zoom * 100) }}%</span>
        <button class="zoom-btn" @click="changeZoom(0.1)">+</button>
        <button class="zoom-reset" @click="resetZoom">Reset</button>
      </div>
    </div>

    <!-- 스크롤 가능한 큰 작업 영역 -->
    <div
      class="canvas-scroll"
      ref="scrollRef"
      @wheel.prevent="onCanvasWheel"
    >
      <div
        class="erd-canvas"
        ref="canvasRef"
        :style="canvasStyle"
        @mousedown="onCanvasBackgroundMouseDown"
        @mousemove="onCanvasMouseMove"
        @mouseup="onCanvasMouseUp"
        @mouseleave="onCanvasMouseUp"
      >
        <!-- 관계선 SVG -->
       <!-- 관계선 SVG -->
<svg
  v-if="relationLines.length > 0"
  class="relation-layer"
  width="100%"
  height="100%"
>
    <g
    v-for="line in relationLines"
    :key="line.id"
    class="relation-group"
    @click.stop="onRelationClick(line.id)"
    @contextmenu.prevent="onRelationRightClick(line.id)"   
  >
      <title>이 관계선을 오른쪽 버튼으로 클릭하면 삭제할 수 있습니다.</title>

    <polyline
      class="relation-line"
      :points="line.points"
    />
    <text
      class="card-label"
      :x="line.fromLabelX"
      :y="line.fromLabelY"
    >
      {{ line.fromCardinality }}
    </text>
    <text
      class="card-label"
      :x="line.toLabelX"
      :y="line.toLabelY"
    >
      {{ line.toCardinality }}
    </text>
  </g>
</svg>

        <!-- 테이블 노드 -->
        <div
          v-for="table in localErd.tables"
          :key="table.id"
          class="table-node"
          :class="{ selected: selectedTableId === table.id }"
          :style="{
            transform: `translate(${table.x}px, ${table.y}px)`
          }"
          @mousedown.stop="onTableMouseDown($event, table)"
        >
          <div class="table-header">
            <input
              v-model="table.name"
              class="table-title-input"
              @change="emitChange"
            />
            <button class="del-table-btn" title="테이블 삭제" @mousedown.stop @click.stop="removeTable(table)">✕</button>
          </div>

          <div class="columns">
            <table class="column-table">
              <tbody>
                <tr
                  v-for="col in table.columns"
                  :key="col.id"
                  class="column-row"
                >
                  <td class="col-name-cell">
                    <input
                      v-model="col.name"
                      class="col-name-input"
                      @change="emitChange"
                    />
                  </td>
                  <td class="col-type-cell">
                    <div class="type-wrap">
                      <select
                        :value="getBaseType(col.type)"
                        class="col-type-select"
                        @change="onTypeChange(col, $event)"
                        @mousedown.stop
                      >
                        <option v-for="t in COL_TYPES" :key="t" :value="t">{{ t }}</option>
                      </select>
                      <input
                        v-if="needsLength(col.type)"
                        :value="col.length ?? 255"
                        type="number"
                        min="1"
                        class="col-len-input"
                        @change="onLengthChange(col, $event)"
                        @mousedown.stop
                      />
                    </div>
                  </td>
                  <td class="pk-cell" title="클릭하여 PK 토글" @mousedown.stop @click.stop="togglePk(col)">
                    <span class="pk-badge" :class="{ active: col.primaryKey }">PK</span>
                  </td>
                  <td class="del-cell" @mousedown.stop>
                    <button class="del-col-btn" title="컬럼 삭제" @click.stop="removeColumn(table, col)">✕</button>
                  </td>
                </tr>
              </tbody>
            </table>

            <button class="add-col-btn" @click.stop="addColumn(table)">
              + 컬럼 추가
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- 관계 생성 모달 -->
    <div v-if="showRelationModal" class="modal-backdrop">
      <div class="modal">
        <div class="modal-header">
          <h3>관계 생성</h3>
          <button class="modal-close" @click="closeRelationModal">✕</button>
        </div>

        <div class="modal-body">
          <div class="field-row">
            <label>From 테이블</label>
            <select v-model="relationForm.fromTableId">
              <option
                v-for="t in localErd.tables"
                :key="t.id"
                :value="t.id"
              >
                {{ t.name }}
              </option>
            </select>
          </div>

          <div class="field-row">
            <label>From 컬럼</label>
            <select v-model="relationForm.fromColumnId">
              <option
                v-for="c in fromColumns"
                :key="c.id"
                :value="c.id"
              >
                {{ c.name }}
              </option>
            </select>
          </div>

          <div class="field-row">
            <label>To 테이블</label>
            <select v-model="relationForm.toTableId">
              <option
                v-for="t in localErd.tables"
                :key="t.id"
                :value="t.id"
              >
                {{ t.name }}
              </option>
            </select>
          </div>

          <div class="field-row">
            <label>To 컬럼</label>
            <select v-model="relationForm.toColumnId">
              <option
                v-for="c in toColumns"
                :key="c.id"
                :value="c.id"
              >
                {{ c.name }}
              </option>
            </select>
          </div>

          <div class="field-row">
            <label>카디널리티</label>
            <select v-model="relationForm.pattern">
              <option value="1:N">1 : N</option>
              <option value="N:1">N : 1</option>
              <option value="1:1">1 : 1</option>
              <option value="N:M">N : M</option>
            </select>
          </div>
        </div>

        <div class="modal-footer">
          <button class="modal-secondary" @click="closeRelationModal">
            취소
          </button>
          <button class="modal-primary" @click="createRelationFromForm">
            생성
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, reactive, ref, watch } from "vue";
import type { ErdModel } from "../api/dtmsApi";

const onRelationRightClick = (id: string) => {
  const relations = localErd.relations as any[];
  const index = relations.findIndex((r: any) => r.id === id);
  if (index === -1) return;

  const ok = window.confirm("이 관계를 삭제할까요?");
  if (!ok) return;

  relations.splice(index, 1);
  emitChange();
};
/**
 * props: v-model:erd
 */
const props = defineProps<{
  erd: ErdModel;
}>();

const emit = defineEmits<{
  (e: "update:erd", value: ErdModel): void;
}>();

// ===== 로컬 ERD 상태 =====
const localErd = reactive<ErdModel>({
  tables: [],
  relations: [],
});

watch(
  () => props.erd,
  (val) => {
    if (!val) {
      localErd.tables = [];
      localErd.relations = [];
      return;
    }

    localErd.tables = JSON.parse(JSON.stringify(val.tables || []));
    localErd.relations = JSON.parse(JSON.stringify(val.relations || []));
  },
  { deep: true, immediate: true }
);

const emitChange = () => {
  emit("update:erd", JSON.parse(JSON.stringify(localErd)) as ErdModel);
};

// ===== 줌 상태 =====
const zoom = ref(1);
const MIN_ZOOM = 0.3;
const MAX_ZOOM = 2;
const WHEEL_ZOOM_STEP = 0.03; // 🔹 휠 한 번당 3%

const canvasStyle = computed(() => ({
  transform: `scale(${zoom.value})`,
  transformOrigin: "0 0",
}));

const changeZoom = (delta: number) => {
  let next = zoom.value + delta;
  if (next < MIN_ZOOM) next = MIN_ZOOM;
  if (next > MAX_ZOOM) next = MAX_ZOOM;
  zoom.value = Number(next.toFixed(2));
};

const resetZoom = () => {
  zoom.value = 1;
};

// 스크롤 컨테이너
const scrollRef = ref<HTMLDivElement | null>(null);

// 휠 줌 (커서 기준)
const onCanvasWheel = (e: WheelEvent) => {
  const scroll = scrollRef.value;
  const prevZoom = zoom.value;

  const direction = e.deltaY > 0 ? -1 : 1;
  let nextZoom = prevZoom + direction * WHEEL_ZOOM_STEP;
  if (nextZoom < MIN_ZOOM) nextZoom = MIN_ZOOM;
  if (nextZoom > MAX_ZOOM) nextZoom = MAX_ZOOM;
  if (nextZoom === prevZoom) return;

  if (!scroll) {
    zoom.value = Number(nextZoom.toFixed(2));
    return;
  }

  const rect = scroll.getBoundingClientRect();

  // 현재 스크롤 + 마우스 위치 → 캔버스 좌표계에서의 포인트
  const offsetX = e.clientX - rect.left + scroll.scrollLeft;
  const offsetY = e.clientY - rect.top + scroll.scrollTop;

  zoom.value = Number(nextZoom.toFixed(2));

  const scale = zoom.value / prevZoom;

  // 포인트 고정되도록 스크롤 보정
  scroll.scrollLeft = offsetX * scale - (e.clientX - rect.left);
  scroll.scrollTop = offsetY * scale - (e.clientY - rect.top);
};

// ===== 캔버스 / 드래그 상태 =====
const canvasRef = ref<HTMLDivElement | null>(null);

const dragging = reactive({
  active: false,
  tableId: null as string | null,
  startMouseX: 0,
  startMouseY: 0,
  startTableX: 0,
  startTableY: 0,
});

const selectedTableId = ref<string | null>(null);

// ===== 패닝 상태 =====
const panning = reactive({
  active: false,
  startX: 0,
  startY: 0,
  startScrollLeft: 0,
  startScrollTop: 0,
});

// 배경 mousedown → 패닝 시작
const onCanvasBackgroundMouseDown = (e: MouseEvent) => {
  const scroll = scrollRef.value;
  if (!scroll) return;

  // 모달 위나 버튼 같은 데서는 안 먹이게 하고 싶으면 여기서 조건 추가 가능
  panning.active = true;
  panning.startX = e.clientX;
  panning.startY = e.clientY;
  panning.startScrollLeft = scroll.scrollLeft;
  panning.startScrollTop = scroll.scrollTop;
};

// 테이블 mousedown → 드래그 시작
const onTableMouseDown = (e: MouseEvent, table: any) => {
  const canvas = canvasRef.value;
  if (!canvas) return;

  selectedTableId.value = table.id;

  const rect = canvas.getBoundingClientRect();
  const scale = zoom.value || 1;

  // 클릭 시 마우스 위치 (캔버스 기준, zoom 보정)
  const mouseX = (e.clientX - rect.left) / scale;
  const mouseY = (e.clientY - rect.top) / scale;

  dragging.active = true;
  dragging.tableId = table.id;
  dragging.startMouseX = mouseX;
  dragging.startMouseY = mouseY;
  dragging.startTableX = table.x || 0;
  dragging.startTableY = table.y || 0;
};

// 캔버스 영역에서 mousemove → 패닝 or 테이블 드래그
const onCanvasMouseMove = (e: MouseEvent) => {
  const scroll = scrollRef.value;
  if (panning.active && scroll) {
    const dx = e.clientX - panning.startX;
    const dy = e.clientY - panning.startY;

    // 드래그 방향과 캔버스가 같이 움직이게
    scroll.scrollLeft = panning.startScrollLeft - dx;
    scroll.scrollTop = panning.startScrollTop - dy;
    return;
  }

  if (!dragging.active || !dragging.tableId) return;
  const canvas = canvasRef.value;
  if (!canvas) return;

  const rect = canvas.getBoundingClientRect();
  const scale = zoom.value || 1;
  const mouseX = (e.clientX - rect.left) / scale;
  const mouseY = (e.clientY - rect.top) / scale;

  const dx = mouseX - dragging.startMouseX;
  const dy = mouseY - dragging.startMouseY;

  const table = (localErd.tables as any[]).find(
    (t: any) => t.id === dragging.tableId
  );
  if (!table) return;

  table.x = dragging.startTableX + dx;
  table.y = dragging.startTableY + dy;

  emitChange();
};

// mouseup or mouseleave → 드래그 / 패닝 종료
const onCanvasMouseUp = () => {
  dragging.active = false;
  dragging.tableId = null;
  panning.active = false;
};

// ===== 테이블 / 컬럼 조작 =====
const addTable = () => {
  const newTable: any = {
    id: "tbl_" + Date.now(),
    name: "new_table",
    x: 300,
    y: 200,
    columns: [],
  };
  (localErd.tables as any[]).push(newTable);
  emitChange();
};

const addColumn = (table: any) => {
  const col: any = {
    id: "col_" + Date.now() + "_" + Math.random(),
    name: "new_column",
    type: "VARCHAR",
    length: 255,
    nullable: true,
    primaryKey: false,
  };
  table.columns.push(col);
  emitChange();
};

const COL_TYPES = [
  'VARCHAR', 'CHAR', 'TEXT',
  'INT', 'BIGINT', 'SMALLINT', 'TINYINT',
  'DECIMAL', 'FLOAT', 'DOUBLE',
  'BOOLEAN',
  'DATE', 'DATETIME', 'TIMESTAMP',
  'JSON', 'BLOB',
] as const;

function getBaseType(type: string): string {
  // 하위호환: 'VARCHAR(255)' → 'VARCHAR'
  const m = type?.match(/^([A-Za-z_]+)/);
  return m ? (m[1] ?? 'VARCHAR').toUpperCase() : (type ?? 'VARCHAR');
}

function needsLength(type: string): boolean {
  const base = getBaseType(type);
  return base === 'VARCHAR' || base === 'CHAR';
}

function onTypeChange(col: any, e: Event) {
  const newType = (e.target as HTMLSelectElement).value;
  col.type = newType;
  if (needsLength(newType)) {
    if (!col.length) col.length = 255;
  } else {
    col.length = null;
  }
  emitChange();
}

function onLengthChange(col: any, e: Event) {
  const val = parseInt((e.target as HTMLInputElement).value, 10);
  col.length = isNaN(val) ? null : val;
  emitChange();
}

function togglePk(col: any) {
  col.primaryKey = !col.primaryKey;
  emitChange();
}

function removeColumn(table: any, col: any) {
  const idx = table.columns.indexOf(col);
  if (idx !== -1) table.columns.splice(idx, 1);
  emitChange();
}

function removeTable(table: any) {
  const tables = localErd.tables as any[];
  const idx = tables.findIndex((t: any) => t.id === table.id);
  if (idx === -1) return;
  tables.splice(idx, 1);
  // 이 테이블과 연결된 관계선도 제거
  const relations = localErd.relations as any[];
  for (let i = relations.length - 1; i >= 0; i--) {
    if (relations[i].fromTableId === table.id || relations[i].toTableId === table.id) {
      relations.splice(i, 1);
    }
  }
  if (selectedTableId.value === table.id) selectedTableId.value = null;
  emitChange();
}

// ===== 자동 배치 =====
const autoLayout = () => {
  const tables = localErd.tables as any[];
  if (tables.length === 0) return;

  const COLS = Math.max(1, Math.ceil(Math.sqrt(tables.length)));
  const H_GAP = 60;
  const V_GAP = 60;
  const START_X = 80;
  const START_Y = 80;

  // 각 행의 최대 높이를 추적해 테이블 크기에 맞게 배치
  const rowMaxHeights: number[] = [];
  tables.forEach((table, i) => {
    const row = Math.floor(i / COLS);
    const tableH = HEADER_HEIGHT + ROW_HEIGHT * (table.columns?.length || 0) + 44;
    rowMaxHeights[row] = Math.max(rowMaxHeights[row] ?? 0, tableH);
  });

  let rowY = START_Y;
  tables.forEach((table, i) => {
    const col = i % COLS;
    const row = Math.floor(i / COLS);
    if (col === 0 && i > 0) {
      rowY += (rowMaxHeights[row - 1] ?? 0) + V_GAP;
    }
    table.x = START_X + col * (TABLE_WIDTH + H_GAP);
    table.y = rowY;
  });

  emitChange();
};

// ===== 관계 생성 모달 상태 =====
const showRelationModal = ref(false);

const relationForm = reactive<{
  fromTableId: string;
  fromColumnId: string;
  toTableId: string;
  toColumnId: string;
  pattern: "1:N" | "N:1" | "1:1" | "N:M";
}>({
  fromTableId: "",
  fromColumnId: "",
  toTableId: "",
  toColumnId: "",
  pattern: "1:N",
});

const fromTable = computed<any | null>(() =>
  (localErd.tables as any[]).find((t: any) => t.id === relationForm.fromTableId) ||
  null
);

const toTable = computed<any | null>(() =>
  (localErd.tables as any[]).find((t: any) => t.id === relationForm.toTableId) ||
  null
);

const fromColumns = computed<any[]>(() =>
  fromTable.value ? fromTable.value.columns || [] : []
);
const toColumns = computed<any[]>(() =>
  toTable.value ? toTable.value.columns || [] : []
);

// 관계 생성 버튼 클릭 → 모달 오픈
const openRelationModal = () => {
  const tables = localErd.tables as any[];

  if (tables.length < 2) {
    window.alert("관계를 생성하려면 최소 2개의 테이블이 필요합니다.");
    return;
  }

  // 각 테이블에 컬럼이 있는지 대략 체크
  const anyHasColumns = tables.some((t) => (t.columns || []).length > 0);
  if (!anyHasColumns) {
    window.alert("관계를 생성하려면 각 테이블에 컬럼이 1개 이상 있어야 합니다.");
    return;
  }

  // 기본 값 세팅: 첫 번째/두 번째 테이블 + 첫 컬럼
  const fromT = tables[0];
  const toT = tables[1];

  relationForm.fromTableId = fromT.id;
  relationForm.toTableId = toT.id;

  relationForm.fromColumnId =
    (fromT.columns && fromT.columns[0] && fromT.columns[0].id) || "";
  relationForm.toColumnId =
    (toT.columns && toT.columns[0] && toT.columns[0].id) || "";

  relationForm.pattern = "1:N";

  showRelationModal.value = true;
};

const closeRelationModal = () => {
  showRelationModal.value = false;
};

// 모달에서 생성 버튼
const createRelationFromForm = () => {
  if (
    !relationForm.fromTableId ||
    !relationForm.fromColumnId ||
    !relationForm.toTableId ||
    !relationForm.toColumnId
  ) {
    window.alert("테이블과 컬럼을 모두 선택해주세요.");
    return;
  }

  if (
    relationForm.fromTableId === relationForm.toTableId &&
    relationForm.fromColumnId === relationForm.toColumnId
  ) {
    window.alert("같은 컬럼 사이에는 관계를 생성할 수 없습니다.");
    return;
  }

  const [fromCard, toCard] = relationForm.pattern.split(":") as [
    string,
    string
  ];

  const newRelation: any = {
    id: "rel_" + Date.now() + "_" + Math.random(),
    fromTableId: relationForm.fromTableId,
    fromColumnId: relationForm.fromColumnId,
    toTableId: relationForm.toTableId,
    toColumnId: relationForm.toColumnId,
    fromCardinality: fromCard,
    toCardinality: toCard,
  };

  (localErd.relations as any[]).push(newRelation);
  emitChange();
  showRelationModal.value = false;
};

// 선 클릭 시 cardinality 토글 (1:N → N:1 → N:M → 1:1 → 다시 1:N ...)
const onRelationClick = (id: string) => {
  const rel: any = (localErd.relations as any[]).find((r: any) => r.id === id);
  if (!rel) return;

  const currentFrom = rel.fromCardinality || "1";
  const currentTo = rel.toCardinality || "N";

  const patterns = [
    { from: "1", to: "N" },
    { from: "N", to: "1" },
    { from: "N", to: "M" },
    { from: "1", to: "1" },
  ];

  const idx = patterns.findIndex(
    (p) => p.from === currentFrom && p.to === currentTo
  );
  const next = patterns[(idx + 1) % patterns.length];
  if (!next) return;

  rel.fromCardinality = next.from;
  rel.toCardinality = next.to;
  emitChange();
};

// ===== 관계선 좌표 계산 =====
const TABLE_WIDTH = 340; // .table-node width와 거의 맞춤
const HEADER_HEIGHT = 28;
const ROW_HEIGHT = 26;

function getColumnAnchorPos(table: any, columnId: string) {
  const idx = table.columns.findIndex((c: any) => c.id === columnId);
  if (idx === -1) {
    // 컬럼 못 찾으면 테이블 중앙 근처
    return {
      xLeft: table.x,
      xRight: table.x + TABLE_WIDTH,
      y: table.y + HEADER_HEIGHT + ROW_HEIGHT,
    };
  }

  const y = table.y + HEADER_HEIGHT + ROW_HEIGHT * (idx + 0.5);

  return {
    xLeft: table.x,
    xRight: table.x + TABLE_WIDTH,
    y,
  };
}

const relationLines = computed(() => {
  const lines: {
    id: string;
    x1: number;
    y1: number;
    x2: number;
    y2: number;
    points: string;
    fromLabelX: number;
    fromLabelY: number;
    toLabelX: number;
    toLabelY: number;
    fromCardinality: string;
    toCardinality: string;
  }[] = [];

  const tablesById = new Map<string, any>();
  for (const t of localErd.tables as any[]) {
    tablesById.set(t.id, t);
  }

  for (const rel of localErd.relations as any[]) {
    const fromTable = tablesById.get(rel.fromTableId);
    const toTable = tablesById.get(rel.toTableId);
    if (!fromTable || !toTable) continue;

    const fromAnchor = getColumnAnchorPos(fromTable, rel.fromColumnId);
    const toAnchor = getColumnAnchorPos(toTable, rel.toColumnId);

    const x1 = fromAnchor.xRight;
    const y1 = fromAnchor.y;
    const x2 = toAnchor.xLeft;
    const y2 = toAnchor.y;

    const fromCard = rel.fromCardinality || "1";
    const toCard = rel.toCardinality || "N";

    // ===== 간단 Manhattan 라우팅 =====
    const pointsArr: [number, number][] = [];
    // 시작점
    pointsArr.push([x1, y1]);

    if (Math.abs(x2 - x1) > 80) {
      // 수평으로 충분히 떨어져 있으면 가운데 x를 기준으로 ┐ / ┘
      const midX = (x1 + x2) / 2;
      pointsArr.push([midX, y1]);
      pointsArr.push([midX, y2]);
    } else {
      // 수평 거리가 짧으면 위로 우회
      const topY = Math.min(fromTable.y, toTable.y) - 40;
      pointsArr.push([x1 + 40, y1]);
      pointsArr.push([x1 + 40, topY]);
      pointsArr.push([x2 - 40, topY]);
      pointsArr.push([x2 - 40, y2]);
    }

    // 끝점
    pointsArr.push([x2, y2]);

    const points = pointsArr.map(([px, py]) => `${px},${py}`).join(" ");

    // 라벨 위치: 첫 segment / 마지막 segment 중간
    const p0 = pointsArr[0] as [number, number];
    const p1 = pointsArr[1] as [number, number];
    const firstSegMidX = (p0[0] + p1[0]) / 2;
    const firstSegMidY = (p0[1] + p1[1]) / 2;

    const lastIndex = pointsArr.length - 1;
    const pLast = pointsArr[lastIndex] as [number, number];
    const pPrev = pointsArr[lastIndex - 1] as [number, number];
    const lastSegMidX = (pLast[0] + pPrev[0]) / 2;
    const lastSegMidY = (pLast[1] + pPrev[1]) / 2;

    const fromLabelX = firstSegMidX;
    const fromLabelY = firstSegMidY - 4;
    const toLabelX = lastSegMidX;
    const toLabelY = lastSegMidY - 4;

    lines.push({
      id: rel.id,
      x1,
      y1,
      x2,
      y2,
      points,
      fromLabelX,
      fromLabelY,
      toLabelX,
      toLabelY,
      fromCardinality: fromCard,
      toCardinality: toCard,
    });
  }

  return lines;
});
</script>

<style scoped>
/* ── 래퍼 ───────────────────────────────────────────────── */
.erd-wrapper {
  display: flex;
  flex-direction: column;
  gap: 10px;
  font-family: "Pretendard", "Noto Sans KR", -apple-system, BlinkMacSystemFont,
    "Segoe UI", system-ui, sans-serif;
}

/* ── 툴바 ───────────────────────────────────────────────── */
.toolbar {
  display: flex;
  gap: 8px;
  align-items: center;
}

.toolbar > button:first-child {
  border: 1px solid #2563eb;
  border-radius: 999px;
  padding: 5px 14px;
  font-size: 0.78rem;
  font-weight: 600;
  background: #2563eb;
  color: #f9fafb;
  cursor: pointer;
  transition: background 0.12s ease;
}
.toolbar > button:first-child:hover {
  background: #1d4ed8;
}

.rel-btn {
  border-radius: 999px;
  border: 1px solid #d1d5db;
  background: #ffffff;
  padding: 5px 14px;
  font-size: 0.78rem;
  font-weight: 500;
  cursor: pointer;
  color: #374151;
  transition: border-color 0.12s ease, color 0.12s ease, background 0.12s ease;
}
.rel-btn:hover {
  border-color: #2563eb;
  color: #2563eb;
  background: rgba(37, 99, 235, 0.04);
}

/* ── 줌 컨트롤 ──────────────────────────────────────────── */
.zoom-group {
  margin-left: auto;
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 0.76rem;
  color: #6b7280;
}

.zoom-btn,
.zoom-reset {
  padding: 3px 8px;
  border-radius: 999px;
  border: 1px solid #d1d5db;
  background: #ffffff;
  cursor: pointer;
  font-size: 0.76rem;
  color: #374151;
  transition: border-color 0.12s ease, background 0.12s ease;
}
.zoom-btn:hover,
.zoom-reset:hover {
  border-color: #2563eb;
  color: #2563eb;
  background: rgba(37, 99, 235, 0.04);
}

.zoom-label {
  min-width: 44px;
  text-align: center;
  font-variant-numeric: tabular-nums;
}

/* ── 스크롤 캔버스 영역 ─────────────────────────────────── */
.canvas-scroll {
  border: 1px solid rgba(148, 163, 184, 0.3);
  border-radius: 8px;
  height: 70vh;
  min-height: 500px;
  overflow: auto;
}

/* ── 실제 캔버스 평면 ───────────────────────────────────── */
.erd-canvas {
  position: relative;
  width: 2200px;
  height: 1400px;
  background-color: #f8faff;
  background-image:
    radial-gradient(circle, #c7d2fe 1px, transparent 1px);
  background-size: 24px 24px;
}

/* ── 관계선 SVG ─────────────────────────────────────────── */
.relation-layer {
  position: absolute;
  inset: 0;
  z-index: 1;
  pointer-events: none;
}

.relation-group {
  pointer-events: visibleStroke;
}

.relation-line {
  stroke: #94a3b8;
  stroke-width: 1.5;
  fill: none;
}

.card-label {
  font-size: 10px;
  fill: #64748b;
  user-select: none;
}

.relation-group:hover .relation-line {
  stroke: #2563eb;
  stroke-width: 2.5;
}
.relation-group:hover .card-label {
  fill: #2563eb;
  font-weight: 600;
}

/* ── 테이블 노드 ────────────────────────────────────────── */
.table-node {
  position: absolute;
  z-index: 2;
  width: 340px;
  background: #ffffff;
  border: 1px solid rgba(148, 163, 184, 0.35);
  border-radius: 8px;
  box-shadow: 0 4px 12px rgba(15, 23, 42, 0.08);
  cursor: move;
  user-select: none;
  font-size: 12px;
  box-sizing: border-box;
  overflow: hidden;
  transition: box-shadow 0.12s ease, border-color 0.12s ease;
}

.table-node.selected {
  border-color: #2563eb;
  box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.18), 0 4px 12px rgba(15, 23, 42, 0.08);
}

/* ── 테이블 헤더 ────────────────────────────────────────── */
.table-header {
  background: #2563eb;
  color: white;
  padding: 6px 8px;
  border-radius: 8px 8px 0 0;
  display: flex;
  align-items: center;
  gap: 4px;
}

.table-title-input {
  flex: 1;
  min-width: 0;
  border: none;
  background: transparent;
  color: white;
  font-weight: 600;
  font-size: 12px;
  outline: none;
}

.del-table-btn {
  flex-shrink: 0;
  border: none;
  background: transparent;
  color: rgba(255, 255, 255, 0.7);
  font-size: 11px;
  cursor: pointer;
  padding: 0 2px;
  line-height: 1;
}

.del-table-btn:hover {
  color: #ffffff;
}

/* ── 컬럼 영역 ──────────────────────────────────────────── */
.columns {
  padding: 4px 6px 6px;
}

.column-table {
  width: 100%;
  border-collapse: collapse;
  table-layout: fixed;
}

.column-row {
  border-bottom: 1px solid #f3f4f6;
}
.column-row:last-child {
  border-bottom: none;
}

.col-name-cell,
.col-type-cell,
.pk-cell,
.del-cell {
  padding: 3px 2px;
}

.col-name-cell  { width: auto; min-width: 60px; }
.col-type-cell  { width: 140px; }
.pk-cell        { width: 28px; text-align: center; cursor: pointer; }
.del-cell       { width: 20px; text-align: center; }

.col-name-input {
  width: 100%;
  border: none;
  outline: none;
  background: transparent;
  border-bottom: 1px dashed #e5e7eb;
  font-size: 11px;
  box-sizing: border-box;
  color: #111827;
}

/* ── 타입 셀 ────────────────────────────────────────────── */
.type-wrap {
  display: flex;
  align-items: center;
  gap: 2px;
}

.col-type-select {
  flex: 1;
  min-width: 0;
  border: none;
  border-bottom: 1px dashed #e5e7eb;
  background: transparent;
  font-size: 11px;
  color: #6b7280;
  outline: none;
  cursor: pointer;
  padding: 0 1px;
  appearance: none;
  -webkit-appearance: none;
}

.col-len-input {
  width: 34px;
  border: none;
  border-bottom: 1px dashed #e5e7eb;
  background: transparent;
  font-size: 10px;
  color: #9ca3af;
  outline: none;
  text-align: right;
  padding: 0;
  /* spinner 숨김 */
  -moz-appearance: textfield;
}
.col-len-input::-webkit-outer-spin-button,
.col-len-input::-webkit-inner-spin-button {
  -webkit-appearance: none;
}

/* ── PK 뱃지 ────────────────────────────────────────────── */
.pk-cell:hover .pk-badge:not(.active) {
  opacity: 0.5;
}

.pk-badge {
  font-size: 9px;
  border-radius: 3px;
  padding: 0 3px;
  height: 15px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-weight: 700;
  letter-spacing: 0.02em;
  transition: all 0.12s ease;
  border: 1px dashed #d1d5db;
  color: #d1d5db;
  background: transparent;
  cursor: pointer;
}

.pk-badge.active {
  background: rgba(37, 99, 235, 0.12);
  color: #2563eb;
  border: 1px solid rgba(37, 99, 235, 0.3);
}

/* ── 컬럼 삭제 버튼 ─────────────────────────────────────── */
.del-col-btn {
  border: none;
  background: transparent;
  color: #d1d5db;
  font-size: 9px;
  cursor: pointer;
  padding: 0 2px;
  border-radius: 2px;
  transition: color 0.1s ease, background 0.1s ease;
  line-height: 1;
}

.del-col-btn:hover {
  color: #dc2626;
  background: rgba(220, 38, 38, 0.08);
}

/* ── 컬럼 추가 버튼 ─────────────────────────────────────── */
.add-col-btn {
  margin-top: 4px;
  font-size: 11px;
  border: 1px dashed #d1d5db;
  background: transparent;
  cursor: pointer;
  padding: 3px 6px;
  border-radius: 4px;
  color: #9ca3af;
  width: 100%;
  text-align: left;
  transition: border-color 0.12s ease, color 0.12s ease;
}
.add-col-btn:hover {
  border-color: #2563eb;
  color: #2563eb;
}

/* ── 모달 ───────────────────────────────────────────────── */
.modal-backdrop {
  position: fixed;
  inset: 0;
  background: rgba(15, 23, 42, 0.3);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 50;
  backdrop-filter: blur(2px);
}

.modal {
  width: 380px;
  max-width: calc(100% - 32px);
  background: #ffffff;
  border: 1px solid rgba(148, 163, 184, 0.24);
  border-radius: 10px;
  box-shadow: 0 20px 40px rgba(15, 23, 42, 0.18);
  padding: 18px 20px 16px;
  box-sizing: border-box;
}

.modal-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 14px;
}

.modal-header h3 {
  margin: 0;
  font-size: 0.94rem;
  font-weight: 600;
  color: #0f172a;
}

.modal-close {
  border: none;
  background: transparent;
  cursor: pointer;
  font-size: 14px;
  color: #9ca3af;
  transition: color 0.12s ease;
}
.modal-close:hover {
  color: #374151;
}

.modal-body {
  display: flex;
  flex-direction: column;
  gap: 10px;
  margin-bottom: 16px;
}

.field-row {
  display: flex;
  flex-direction: column;
  gap: 4px;
  font-size: 0.78rem;
}

.field-row label {
  color: #6b7280;
  font-weight: 500;
}

.field-row select {
  padding: 6px 8px;
  border-radius: 6px;
  border: 1px solid #d1d5db;
  font-size: 0.78rem;
  color: #111827;
  outline: none;
  background: #ffffff;
  transition: border-color 0.12s ease;
}
.field-row select:focus {
  border-color: #2563eb;
}

.modal-footer {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
}

.modal-secondary,
.modal-primary {
  font-size: 0.78rem;
  font-weight: 500;
  padding: 6px 14px;
  border-radius: 999px;
  cursor: pointer;
  transition: background 0.12s ease, border-color 0.12s ease, color 0.12s ease;
}

.modal-secondary {
  border: 1px solid #d1d5db;
  background: #ffffff;
  color: #374151;
}
.modal-secondary:hover {
  border-color: #9ca3af;
  background: #f9fafb;
}

.modal-primary {
  border: none;
  background: #2563eb;
  color: #ffffff;
  box-shadow: 0 4px 10px rgba(37, 99, 235, 0.3);
}
.modal-primary:hover {
  background: #1d4ed8;
}
</style>
