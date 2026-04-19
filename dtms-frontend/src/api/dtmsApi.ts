// src/api/dtmsApi.ts
import axios from 'axios';
import {
  getAccessToken,
  getRefreshToken,
  updateAccessToken,
  clearSession,
  saveSession,
  type AuthUser,
} from '@/auth';

const api = axios.create({
  baseURL: 'http://localhost:8080/api',
});

// ===== 요청 인터셉터: Authorization 헤더 자동 주입 =====
api.interceptors.request.use((config) => {
  const token = getAccessToken();
  if (token) {
    config.headers['Authorization'] = `Bearer ${token}`;
  }
  return config;
});

// ===== 응답 인터셉터: 언래핑 + 401 처리 =====
api.interceptors.response.use(
  (response) => {
    // 서버 응답: { success: true, data: {...} } → data만 추출
    const body = response.data;
    if (body && typeof body === 'object' && 'success' in body) {
      response.data = body.data ?? null;
    }
    return response;
  },
  async (error) => {
    const originalRequest = error.config;

    if (
      error.response?.status === 401 &&
      !originalRequest._retry &&
      originalRequest.url !== '/auth/refresh'
    ) {
      originalRequest._retry = true;

      const refreshToken = getRefreshToken();
      if (refreshToken) {
        try {
          const res = await api.post('/auth/refresh', { refreshToken });
          // 인터셉터를 거쳐 data 언래핑: { accessToken } 형태
          const newAccessToken: string = res.data?.accessToken ?? res.data;
          updateAccessToken(newAccessToken);
          originalRequest.headers['Authorization'] = `Bearer ${newAccessToken}`;
          return api(originalRequest);
        } catch {
          clearSession();
          window.location.href = '/login';
          return Promise.reject(error);
        }
      }

      clearSession();
      window.location.href = '/login';
    }

    return Promise.reject(error);
  },
);

// ===== 인증 =====

export interface LoginPayload {
  email: string;
  password: string;
}

export interface LoginResult {
  accessToken: string;
  refreshToken: string;
  user: AuthUser;
}

export async function login(payload: LoginPayload): Promise<void> {
  const res = await api.post<LoginResult>('/auth/login', payload);
  const { accessToken, refreshToken, user } = res.data;
  saveSession(accessToken, refreshToken, user);
}

export interface SignupPayload {
  name: string;
  email: string;
  password: string;
}

export async function signup(payload: SignupPayload): Promise<void> {
  await api.post('/auth/signup', payload);
}

export async function logout(): Promise<void> {
  try {
    await api.post('/auth/logout');
  } finally {
    clearSession();
  }
}

const OAUTH_BASE = 'http://localhost:8080/api/auth/oauth2';

export function redirectToKakaoLogin(stayLoggedIn = false) {
  const url = stayLoggedIn ? `${OAUTH_BASE}/kakao` : `${OAUTH_BASE}/kakao?forceLogin=true`;
  window.location.href = url;
}

export function redirectToGoogleLogin() {
  window.location.href = `${OAUTH_BASE}/google`;
}

// ===== 타입 정의 =====

export interface DbConnectionInfo {
  dbType: 'MYSQL' | 'POSTGRES';
  host: string;
  port: number;
  databaseName: string;
  username: string;
  password: string;
}

export interface ErdColumn {
  id: string;
  name: string;
  type: string;
  length?: number | null;
  nullable: boolean;
  primaryKey: boolean;
}

export interface ErdTable {
  id: string;
  name: string;
  columns: ErdColumn[];
  x?: number;
  y?: number;
}

export interface ErdRelation {
  id: string;
  fromTableId: string;
  toTableId: string;
}

export interface ErdModel {
  tables: ErdTable[];
  relations?: ErdRelation[];
}

export interface Project {
  id: number;
  name: string;
  description?: string;
  dbConnection: DbConnectionInfo;
  erdJson: ErdModel | null;
  createdAt: string;
  updatedAt: string;
}

// ===== Workspace 타입 =====

export type WorkspaceEnvironment = 'PRODUCTION' | 'STAGING' | 'DEVELOPMENT';
export type ApprovalPolicy = 'MANUAL' | 'AUTO';

export interface Workspace {
  workspaceId: number;
  name: string;
  description?: string;
  environment: WorkspaceEnvironment;
  projectCount: number;
  memberCount: number;
  approvalPolicy: ApprovalPolicy;
  lastActivityAt?: string;
  createdAt: string;
}

export interface WorkspaceMember {
  userId: string;
  email: string;
  name: string;
  role: 'OWNER' | 'MEMBER';
  joinedAt: string;
}

export interface CreateWorkspacePayload {
  name: string;
  description?: string;
  environment: WorkspaceEnvironment;
  approvalPolicy: ApprovalPolicy;
}

export interface UpdateWorkspacePayload {
  name?: string;
  description?: string;
  environment?: WorkspaceEnvironment;
  approvalPolicy?: ApprovalPolicy;
}

// ===== Workspace API =====

export async function fetchWorkspaces(): Promise<Workspace[]> {
  const res = await api.get('/workspaces');
  return (res.data ?? []) as Workspace[];
}

export async function createWorkspace(payload: CreateWorkspacePayload): Promise<Workspace> {
  const res = await api.post('/workspaces', payload);
  return res.data as Workspace;
}

export async function updateWorkspace(id: number, payload: UpdateWorkspacePayload): Promise<Workspace> {
  const res = await api.put(`/workspaces/${id}`, payload);
  return res.data as Workspace;
}

export async function fetchWorkspaceMembers(id: number): Promise<WorkspaceMember[]> {
  const res = await api.get(`/workspaces/${id}/members`);
  return (res.data ?? []) as WorkspaceMember[];
}

export async function inviteMember(
  workspaceId: number,
  payload: { email: string; role: 'OWNER' | 'MEMBER' },
): Promise<WorkspaceMember> {
  const res = await api.post(`/workspaces/${workspaceId}/members`, payload);
  return res.data as WorkspaceMember;
}

// ===== Project API =====

export interface CreateProjectPayload {
  name: string;
  description?: string;
  workspaceId?: number;
  dbConnection: DbConnectionInfo;
}

export interface UpdateProjectPayload {
  name?: string;
  description?: string;
  dbConnection?: DbConnectionInfo;
}

export async function createProject(payload: CreateProjectPayload): Promise<Project> {
  const res = await api.post('/projects', payload);
  return res.data as Project;
}

export async function fetchProjects(workspaceId?: number): Promise<Project[]> {
  const params = workspaceId ? { workspaceId } : undefined;
  const res = await api.get('/projects', { params });
  return (res.data ?? []) as Project[];
}

export async function fetchProject(id: number): Promise<Project> {
  const res = await api.get(`/projects/${id}`);
  return res.data as Project;
}

export async function updateProject(id: number, payload: UpdateProjectPayload): Promise<Project> {
  const res = await api.put(`/projects/${id}`, payload);
  return res.data as Project;
}

export async function deleteProject(id: number): Promise<void> {
  await api.delete(`/projects/${id}`);
}

// ===== ERD / DDL API =====

export async function updateErd(
  projectId: number,
  erd: ErdModel,
  applyToDb: boolean,
) {
  const res = await api.put(`/projects/${projectId}/erd`, { erd, applyToDb });
  return res.data;
}

export async function previewDdl(
  projectId: number,
  erd: ErdModel,
): Promise<{ ddl: string }> {
  const res = await api.post(`/projects/${projectId}/ddl/preview`, { erd });
  return res.data as { ddl: string };
}

export async function testConnection(
  projectId: number,
): Promise<{ connected: boolean; latencyMs?: number; error?: string }> {
  const res = await api.post(`/projects/${projectId}/test-connection`);
  return res.data;
}

// ===== Migration API =====

export type MigrationStatus = 'PENDING' | 'APPROVED' | 'REJECTED' | 'APPLIED';
export type RiskLevel = 'LOW' | 'MEDIUM' | 'HIGH';

export interface Migration {
  migrationId: number;
  projectId: number;
  description: string;
  status: MigrationStatus;
  riskLevel: RiskLevel;
  riskDetails: string[];
  script: string;
  createdAt: string;
  appliedAt?: string;
}

export async function createMigration(
  projectId: number,
  description: string,
): Promise<Migration> {
  const res = await api.post(`/projects/${projectId}/migrations`, { description });
  return res.data as Migration;
}

export async function fetchMigrations(
  projectId: number,
  status?: MigrationStatus,
): Promise<Migration[]> {
  const params = status ? { status } : undefined;
  const res = await api.get(`/projects/${projectId}/migrations`, { params });
  return (res.data ?? []) as Migration[];
}

export async function approveMigration(
  projectId: number,
  migrationId: number,
): Promise<void> {
  await api.post(`/projects/${projectId}/migrations/${migrationId}/approve`);
}

export async function applyMigration(
  projectId: number,
  migrationId: number,
): Promise<void> {
  await api.post(`/projects/${projectId}/migrations/${migrationId}/apply`);
}

// ===== Docs API =====

export type DocTag = 'getting-started' | 'migration' | 'guideline' | 'security';

export interface Doc {
  docId: number;
  workspaceId: number;
  title: string;
  description: string;
  tag: DocTag;
  readTimeMinutes: number;
  isNew?: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CreateDocPayload {
  title: string;
  description: string;
  tag: DocTag;
  content: string;
}

export interface UpdateDocPayload {
  title?: string;
  description?: string;
  tag?: DocTag;
  content?: string;
}

export async function fetchDocs(
  workspaceId: number,
  params?: { tag?: DocTag; q?: string },
): Promise<Doc[]> {
  const res = await api.get(`/workspaces/${workspaceId}/docs`, { params });
  return (res.data ?? []) as Doc[];
}

export async function createDoc(
  workspaceId: number,
  payload: CreateDocPayload,
): Promise<Doc> {
  const res = await api.post(`/workspaces/${workspaceId}/docs`, payload);
  return res.data as Doc;
}

export async function updateDoc(
  workspaceId: number,
  docId: number,
  payload: UpdateDocPayload,
): Promise<Doc> {
  const res = await api.put(`/workspaces/${workspaceId}/docs/${docId}`, payload);
  return res.data as Doc;
}

export async function deleteDoc(workspaceId: number, docId: number): Promise<void> {
  await api.delete(`/workspaces/${workspaceId}/docs/${docId}`);
}

// ── API Keys ──────────────────────────────────────────────────────────────────
export interface ApiKey {
  id: number;
  name: string;
  keyValue: string;
  createdAt: string;
}

export interface CreateApiKeyPayload {
  name: string;
}

export async function fetchApiKeys(workspaceId: number): Promise<ApiKey[]> {
  const res = await api.get(`/workspaces/${workspaceId}/api-keys`);
  return (res.data ?? []) as ApiKey[];
}

export async function createApiKey(
  workspaceId: number,
  payload: CreateApiKeyPayload,
): Promise<ApiKey> {
  const res = await api.post(`/workspaces/${workspaceId}/api-keys`, payload);
  return res.data as ApiKey;
}
