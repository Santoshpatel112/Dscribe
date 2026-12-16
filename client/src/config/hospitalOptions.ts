import type { AdmissionStatus, Department, Gender, Ward } from "@/types/patient";

export const GENDERS: readonly Gender[] = ["Male", "Female", "Other"];

export const WARDS: readonly Ward[] = [
  "General Ward",
  "ICU",
  "Emergency",
  "Private Ward",
  "Pediatric Ward",
  "Maternity Ward",
];

export const DEPARTMENTS: readonly Department[] = [
  "Cardiology",
  "Neurology",
  "Orthopedics",
  "General Medicine",
  "Pediatrics",
  "Surgery",
  "Emergency Medicine",
];

export const DOCTORS_BY_DEPARTMENT: Record<Department, readonly string[]> = {
  Cardiology: ["Dr. Amit Sharma", "Dr. Kavita Rao", "Dr. Vikram Deshmukh"],
  Neurology: ["Dr. Meera Iyer", "Dr. Siddharth Nair"],
  Orthopedics: ["Dr. Rajesh Kulkarni", "Dr. Ananya Verma"],
  "General Medicine": ["Dr. Priya Menon", "Dr. Arjun Kapoor", "Dr. Sunita Joshi"],
  Pediatrics: ["Dr. Neha Gupta", "Dr. Rohan Chatterjee"],
  Surgery: ["Dr. Sanjay Malhotra", "Dr. Deepika Menon"],
  "Emergency Medicine": ["Dr. Vivek Sinha", "Dr. Pooja Hegde"],
};

export const ALL_DOCTORS: readonly string[] = Object.values(DOCTORS_BY_DEPARTMENT).flat();

export const ADMISSION_STATUSES: readonly AdmissionStatus[] = [
  "Admitted",
  "Discharged",
];

export function getDoctorsForDepartment(department: string): readonly string[] {
  if (department && department in DOCTORS_BY_DEPARTMENT) {
    return DOCTORS_BY_DEPARTMENT[department as Department];
  }
  return ALL_DOCTORS;
}
