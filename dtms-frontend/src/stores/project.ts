// src/stores/project.ts
import { defineStore } from 'pinia';
import { ref } from 'vue';
import {
  fetchProjects,
  fetchProject,
  createProject,
  updateProject,
  deleteProject,
  type Project,
  type CreateProjectPayload,
  type UpdateProjectPayload,
} from '@/api/dtmsApi';

export const useProjectStore = defineStore('project', () => {
  const projects = ref<Project[]>([]);
  const isLoading = ref(false);
  const error = ref<string | null>(null);

  const currentProject = ref<Project | null>(null);
  const isCurrentLoading = ref(false);
  const currentError = ref<string | null>(null);

  async function loadProjects(workspaceId?: number) {
    isLoading.value = true;
    error.value = null;
    try {
      projects.value = await fetchProjects(workspaceId);
    } catch (e: any) {
      error.value = e.response?.data?.message ?? '프로젝트를 불러오지 못했습니다.';
    } finally {
      isLoading.value = false;
    }
  }

  async function loadProject(id: number) {
    isCurrentLoading.value = true;
    currentError.value = null;
    try {
      currentProject.value = await fetchProject(id);
    } catch (e: any) {
      currentError.value = e.response?.data?.message ?? '프로젝트를 불러오지 못했습니다.';
    } finally {
      isCurrentLoading.value = false;
    }
  }

  async function addProject(payload: CreateProjectPayload): Promise<Project> {
    const project = await createProject(payload);
    projects.value.unshift(project);
    return project;
  }

  async function editProject(id: number, payload: UpdateProjectPayload): Promise<void> {
    const updated = await updateProject(id, payload);
    const idx = projects.value.findIndex((p) => p.id === id);
    if (idx !== -1) projects.value[idx] = updated;
  }

  async function removeProject(id: number): Promise<void> {
    await deleteProject(id);
    projects.value = projects.value.filter((p) => p.id !== id);
  }

  return {
    projects,
    isLoading,
    error,
    currentProject,
    isCurrentLoading,
    currentError,
    loadProjects,
    loadProject,
    addProject,
    editProject,
    removeProject,
  };
});
