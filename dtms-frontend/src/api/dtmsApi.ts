// src/api/dtmsApi.ts
import axios from "axios";

const api = axios.create({
  baseURL: "http://localhost:8080/api",
});

export interface DbConnectionInfo {
  dbType: "MYSQL" | "POSTGRES";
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
  // 나중에 fromColumnId / toColumnId 도 추가 가능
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

// 프로젝트 생성
export async function createProject(payload: {
  name: string;
  description?: string;
  dbConnection: DbConnectionInfo;
}) {
  const res = await api.post("/projects", payload);
  return res.data as Project;
}

// 프로젝트 리스트 조회
export async function fetchProjects() {
  const res = await api.get("/projects");
  return res.data as Project[];
}

// 프로젝트 상세 조회
export async function fetchProject(id: number) {
  const res = await api.get(`/projects/${id}`);
  return res.data as Project;
}

// ERD 저장 & (옵션) DB 적용
export async function updateErd(
  projectId: number,
  erd: ErdModel,
  applyToDb: boolean
) {
  const res = await api.put(`/projects/${projectId}/erd`, {
    erd,
    applyToDb,
  });
  return res.data;
}

// DDL 미리보기
export async function previewDdl(projectId: number, erd: ErdModel) {
  const res = await api.post(`/projects/${projectId}/ddl/preview`, {
    erd,
  });
  return res.data as { ddl: string };
}
