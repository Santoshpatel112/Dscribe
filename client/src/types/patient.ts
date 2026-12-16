export type Gender = "Male" | "Female" | "Other";

export type Ward =
  | "General Ward"
  | "ICU"
  | "Emergency"
  | "Private Ward"
  | "Pediatric Ward"
  | "Maternity Ward";

export type Department =
  | "Cardiology"
  | "Neurology"
  | "Orthopedics"
  | "General Medicine"
  | "Pediatrics"
  | "Surgery"
  | "Emergency Medicine";

export type AdmissionStatus = "Admitted" | "Discharged";

export interface Patient {
  id: string;
  name: string;
  age: number;
  gender: Gender;
  ward: Ward;
  department: Department;
  doctor: string;
  admission_date: string;
  status: AdmissionStatus;
  created_at: string;
  updated_at: string;
}

export interface PatientFormValues {
  name: string;
  age: number;
  gender: Gender;
  ward: Ward;
  department: Department;
  doctor: string;
  admission_date: string;
  status?: AdmissionStatus;
}

export interface PatientSummaryCounts {
  total_patients: number;
  admitted_count: number;
  discharged_count: number;
}

export interface PatientListResponse {
  items: Patient[];
  total: number;
  page: number;
  limit: number;
  total_pages: number;
  summary: PatientSummaryCounts;
}

export interface PatientQueryParams {
  name?: string;
  ward?: string;
  department?: string;
  doctor?: string;
  status?: string;
  page?: number;
  limit?: number;
}

export interface DistributionItem {
  label: string;
  total: number;
  admitted: number;
  discharged: number;
}

export interface DashboardStats {
  total_patients: number;
  currently_admitted: number;
  discharged_patients: number;
  todays_admissions: number;
  ward_distribution: DistributionItem[];
  department_distribution: DistributionItem[];
  recent_patients: Patient[];
  recent_admissions: Patient[];
}

export interface ApiErrorPayload {
  success: false;
  error: {
    code: string;
    message: string;
    details?: Array<{ field?: string; message: string }> | Record<string, unknown>;
  };
}
