// src/stores/workspace.ts
import { defineStore } from 'pinia';
import { ref, computed } from 'vue';
import {
  fetchWorkspaces,
  createWorkspace,
  updateWorkspace,
  type Workspace,
  type CreateWorkspacePayload,
  type UpdateWorkspacePayload,
} from '@/api/dtmsApi';

export const useWorkspaceStore = defineStore('workspace', () => {
  const workspaces = ref<Workspace[]>([]);
  const selectedWorkspaceId = ref<number | null>(null);
  const isLoading = ref(false);
  const error = ref<string | null>(null);

  const selectedWorkspace = computed(() =>
    workspaces.value.find((w) => w.workspaceId === selectedWorkspaceId.value) ?? null,
  );

  async function loadWorkspaces() {
    isLoading.value = true;
    error.value = null;
    try {
      workspaces.value = await fetchWorkspaces();
    } catch (e: any) {
      error.value = e.response?.data?.message ?? '워크스페이스를 불러오지 못했습니다.';
    } finally {
      isLoading.value = false;
    }
  }

  async function addWorkspace(payload: CreateWorkspacePayload): Promise<Workspace> {
    const ws = await createWorkspace(payload);
    workspaces.value.unshift(ws);
    return ws;
  }

  async function editWorkspace(id: number, payload: UpdateWorkspacePayload): Promise<void> {
    const updated = await updateWorkspace(id, payload);
    const idx = workspaces.value.findIndex((w) => w.workspaceId === id);
    if (idx !== -1) workspaces.value[idx] = updated;
  }

  function selectWorkspace(id: number) {
    selectedWorkspaceId.value = id;
  }

  return {
    workspaces,
    selectedWorkspaceId,
    selectedWorkspace,
    isLoading,
    error,
    loadWorkspaces,
    addWorkspace,
    editWorkspace,
    selectWorkspace,
  };
});
