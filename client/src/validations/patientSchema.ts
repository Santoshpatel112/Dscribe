import { z } from "zod";
import {
  ALL_DOCTORS,
  ADMISSION_STATUSES,
  DEPARTMENTS,
  DOCTORS_BY_DEPARTMENT,
  GENDERS,
  WARDS,
} from "@/config/hospitalOptions";
import type { AdmissionStatus, Department, Gender, Ward } from "@/types/patient";

export function getTodayIsoDate(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

const NAME_REGEX = /^[A-Za-z]+(?: [A-Za-z]+)*$/;

export const patientFormSchema = z
  .object({
    name: z
      .string()
      .transform((val) => val.trim().replace(/\s+/g, " "))
      .refine((val) => val.length > 0, "Full name is required.")
      .refine((val) => val.length >= 2, "Full name must be at least 2 characters.")
      .refine((val) => val.length <= 100, "Full name must not exceed 100 characters.")
      .refine(
        (val) => NAME_REGEX.test(val),
        "Full name must contain only alphabetic characters and spaces."
      ),
    age: z.preprocess(
      (val) => {
        if (val === "" || val === null || val === undefined) return undefined;
        if (typeof val === "number") return Number.isNaN(val) ? undefined : val;
        if (typeof val === "string") {
          const trimmed = val.trim();
          if (!trimmed) return undefined;
          if (!/^-?\d+(\.\d+)?$/.test(trimmed)) return trimmed;
          return Number(trimmed);
        }
        return val;
      },
      z
        .number({
          error: (issue) =>
            issue.input === undefined
              ? "Age is required."
              : "Age must be a valid integer.",
        })
        .refine((n) => Number.isInteger(n), "Age must be a whole integer.")
        .refine((n) => n >= 0, "Age must be at least 0.")
        .refine((n) => n <= 120, "Age must not exceed 120.")
    ),
    gender: z
      .string()
      .min(1, "Please select a gender.")
      .refine(
        (val): val is Gender => GENDERS.includes(val as Gender),
        "Please select a valid gender."
      ),
    ward: z
      .string()
      .min(1, "Please select a ward.")
      .refine(
        (val): val is Ward => WARDS.includes(val as Ward),
        "Please select a valid ward."
      ),
    department: z
      .string()
      .min(1, "Please select a department.")
      .refine(
        (val): val is Department => DEPARTMENTS.includes(val as Department),
        "Please select a valid department."
      ),
    doctor: z
      .string()
      .min(1, "Please select an attending doctor.")
      .refine(
        (val) => ALL_DOCTORS.includes(val),
        "Please select a valid configured doctor."
      ),
    admission_date: z
      .string()
      .min(1, "Admission date is required.")
      .regex(/^\d{4}-\d{2}-\d{2}$/, "Admission date must be in YYYY-MM-DD format.")
      .refine((val) => {
        const [y, m, d] = val.split("-").map(Number);
        const dt = new Date(y, m - 1, d);
        return (
          dt.getFullYear() === y &&
          dt.getMonth() === m - 1 &&
          dt.getDate() === d
        );
      }, "Please enter a valid calendar date.")
      .refine(
        (val) => val <= getTodayIsoDate(),
        "Admission date cannot be in the future."
      ),
    status: z
      .string()
      .refine(
        (val): val is AdmissionStatus =>
          ADMISSION_STATUSES.includes(val as AdmissionStatus),
        "Invalid admission status."
      )
      .optional()
      .default("Admitted"),
  })
  .superRefine((data, ctx) => {
    const deptDoctors = DOCTORS_BY_DEPARTMENT[data.department as Department];
    if (deptDoctors && !deptDoctors.includes(data.doctor)) {
      ctx.addIssue({
        code: "custom",
        path: ["doctor"],
        message: `${data.doctor} is not assigned to ${data.department}.`,
      });
    }
  });

export type PatientFormSchemaInput = z.input<typeof patientFormSchema>;
export type PatientFormSchemaOutput = z.output<typeof patientFormSchema>;
