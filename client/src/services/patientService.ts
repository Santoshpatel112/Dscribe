import { apiClient } from "@/services/apiClient";
import type {
  DashboardStats,
  Patient,
  PatientFormValues,
  PatientListResponse,
  PatientQueryParams,
} from "@/types/patient";

export interface HealthResponse {
  status: "healthy" | "degraded";
  database: "connected" | "disconnected";
  database_name: string;
}

export interface WorkspaceSettingsPayload {
  default_page_size: number;
  table_density: "comfortable" | "compact";
  sidebar_collapsed: boolean;
  theme_preference: "system" | "light" | "dark";
}

export interface WorkspaceSettingsResponse extends WorkspaceSettingsPayload {
  updated_at: string;
}

export const patientService = {
  async listPatients(params: PatientQueryParams = {}): Promise<PatientListResponse> {
    const cleanParams: Record<string, string | number> = {};
    if (params.name?.trim()) cleanParams.name = params.name.trim();
    if (params.ward?.trim()) cleanParams.ward = params.ward.trim();
    if (params.department?.trim()) cleanParams.department = params.department.trim();
    if (params.doctor?.trim()) cleanParams.doctor = params.doctor.trim();
    if (params.status?.trim()) cleanParams.status = params.status.trim();
    if (params.page) cleanParams.page = params.page;
    if (params.limit) cleanParams.limit = params.limit;

    const { data } = await apiClient.get<PatientListResponse>("/api/patients", {
      params: cleanParams,
    });
    return data;
  },

  async getPatient(patientId: string): Promise<Patient> {
    const { data } = await apiClient.get<Patient>(`/api/patients/${patientId}`);
    return data;
  },

  async createPatient(payload: PatientFormValues): Promise<Patient> {
    const { data } = await apiClient.post<Patient>("/api/patients", payload);
    return data;
  },

  async updatePatient(
    patientId: string,
    payload: PatientFormValues
  ): Promise<Patient> {
    const { data } = await apiClient.put<Patient>(
      `/api/patients/${patientId}`,
      payload
    );
    return data;
  },

  async dischargePatient(patientId: string): Promise<Patient> {
    const { data } = await apiClient.patch<Patient>(
      `/api/patients/${patientId}/discharge`
    );
    return data;
  },

  async deletePatient(patientId: string): Promise<{ deleted_id: string }> {
    const { data } = await apiClient.delete<{
      success: boolean;
      message: string;
      data: { deleted_id: string };
    }>(`/api/patients/${patientId}`);
    return data.data;
  },

  async getDashboardStats(): Promise<DashboardStats> {
    const { data } = await apiClient.get<DashboardStats>("/api/dashboard/stats");
    return data;
  },

  async getHealth(): Promise<HealthResponse> {
    const { data } = await apiClient.get<HealthResponse>("/api/health");
    return data;
  },

  async getSettings(): Promise<WorkspaceSettingsResponse> {
    const { data } = await apiClient.get<WorkspaceSettingsResponse>("/api/settings");
    return data;
  },

  async updateSettings(
    payload: WorkspaceSettingsPayload
  ): Promise<WorkspaceSettingsResponse> {
    const { data } = await apiClient.put<WorkspaceSettingsResponse>(
      "/api/settings",
      payload
    );
    return data;
  },
};
