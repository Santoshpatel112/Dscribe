import { useEffect } from "react";
import { useForm, type FieldErrors } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, Save } from "lucide-react";
import axios from "axios";
import {
  DEPARTMENTS,
  DOCTORS_BY_DEPARTMENT,
  GENDERS,
  WARDS,
} from "@/config/hospitalOptions";
import { Button } from "@/components/ui/Button";
import {
  FormField,
  controlBaseClassName,
  controlErrorClassName,
} from "@/components/ui/FormField";
import {
  getTodayIsoDate,
  patientFormSchema,
  type PatientFormSchemaInput,
  type PatientFormSchemaOutput,
} from "@/validations/patientSchema";
import type { ApiErrorPayload, Department, PatientFormValues } from "@/types/patient";
import { cn } from "@/utils/cn";

interface PatientFormProps {
  mode: "create" | "edit";
  initialValues?: Partial<PatientFormValues>;
  onSubmit: (values: PatientFormValues) => Promise<void>;
  onCancel: () => void;
  submitLabel?: string;
}

export function PatientForm({
  mode,
  initialValues,
  onSubmit,
  onCancel,
  submitLabel,
}: PatientFormProps) {
  const todayIso = getTodayIsoDate();

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    setError,
    setFocus,
    formState: { errors, isSubmitting, isDirty },
  } = useForm<PatientFormSchemaInput, unknown, PatientFormSchemaOutput>({
    resolver: zodResolver(patientFormSchema),
    mode: "onTouched",
    reValidateMode: "onChange",
    defaultValues: {
      name: initialValues?.name ?? "",
      age: initialValues?.age !== undefined ? String(initialValues.age) : "",
      gender: initialValues?.gender ?? "",
      ward: initialValues?.ward ?? "",
      department: initialValues?.department ?? "",
      doctor: initialValues?.doctor ?? "",
      admission_date: initialValues?.admission_date ?? todayIso,
      status: initialValues?.status ?? "Admitted",
    },
  });

  const selectedDepartment = watch("department");
  const selectedDoctor = watch("doctor");

  const departmentDoctors =
    selectedDepartment && selectedDepartment in DOCTORS_BY_DEPARTMENT
      ? DOCTORS_BY_DEPARTMENT[selectedDepartment as Department]
      : [];

  // Keep doctor compatible whenever department changes.
  useEffect(() => {
    if (!selectedDepartment) {
      if (selectedDoctor) {
        setValue("doctor", "", { shouldValidate: false });
      }
      return;
    }
    const validForDept =
      DOCTORS_BY_DEPARTMENT[selectedDepartment as Department] ?? [];
    if (selectedDoctor && !validForDept.includes(selectedDoctor)) {
      setValue("doctor", "", { shouldValidate: true, shouldDirty: true });
    }
  }, [selectedDepartment, selectedDoctor, setValue]);

  // Warn user before unloading tab if form has unsaved edits.
  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (isDirty && !isSubmitting) {
        e.preventDefault();
        e.returnValue = "";
      }
    };
    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, [isDirty, isSubmitting]);

  const handleCancelClick = () => {
    if (isDirty && !isSubmitting) {
      const proceed = window.confirm(
        "You have unsaved patient information. Discard changes and leave?"
      );
      if (!proceed) return;
    }
    onCancel();
  };

  const onInvalidSubmit = (formErrors: FieldErrors<PatientFormSchemaInput>) => {
    const firstField = Object.keys(formErrors)[0] as
      | keyof PatientFormSchemaInput
      | undefined;
    if (firstField) {
      setFocus(firstField);
    }
  };

  const handleFormSubmit = async (parsed: PatientFormSchemaOutput) => {
    try {
      await onSubmit(parsed as PatientFormValues);
    } catch (err) {
      if (axios.isAxiosError(err)) {
        const apiErr = err.response?.data as ApiErrorPayload | undefined;
        const details = apiErr?.error?.details;
        if (Array.isArray(details)) {
          let focused = false;
          details.forEach((item) => {
            if (item.field) {
              const fieldKey = item.field as keyof PatientFormSchemaInput;
              setError(fieldKey, { type: "server", message: item.message });
              if (!focused) {
                setFocus(fieldKey);
                focused = true;
              }
            }
          });
        }
      }
    }
  };

  const buttonText =
    submitLabel ?? (mode === "create" ? "Admit Patient" : "Save Changes");

  return (
    <form
      noValidate
      onSubmit={handleSubmit(handleFormSubmit, onInvalidSubmit)}
      className="space-y-6"
    >
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        <FormField
          id="patient-name"
          label="Full Name"
          required
          hint="Alphabetic characters and spaces only (e.g., Rahul Sharma)"
          error={errors.name?.message}
          className="md:col-span-2"
        >
          <input
            id="patient-name"
            type="text"
            autoComplete="name"
            placeholder="Enter patient's full name"
            aria-invalid={errors.name ? "true" : "false"}
            aria-describedby={
              errors.name
                ? "patient-name-hint patient-name-error"
                : "patient-name-hint"
            }
            {...register("name")}
            className={cn(
              controlBaseClassName,
              errors.name && controlErrorClassName
            )}
          />
        </FormField>

        <FormField
          id="patient-age"
          label="Age (Years)"
          required
          hint="Whole number between 0 and 120"
          error={errors.age?.message}
        >
          <input
            id="patient-age"
            type="number"
            inputMode="numeric"
            min={0}
            max={120}
            step={1}
            placeholder="e.g., 35"
            aria-invalid={errors.age ? "true" : "false"}
            aria-describedby={
              errors.age
                ? "patient-age-hint patient-age-error"
                : "patient-age-hint"
            }
            {...register("age")}
            className={cn(
              controlBaseClassName,
              errors.age && controlErrorClassName
            )}
          />
        </FormField>

        <FormField
          id="patient-gender"
          label="Gender"
          required
          error={errors.gender?.message}
        >
          <select
            id="patient-gender"
            aria-invalid={errors.gender ? "true" : "false"}
            aria-describedby={errors.gender ? "patient-gender-error" : undefined}
            {...register("gender")}
            className={cn(
              controlBaseClassName,
              errors.gender && controlErrorClassName
            )}
          >
            <option value="">Select gender</option>
            {GENDERS.map((g) => (
              <option key={g} value={g}>
                {g}
              </option>
            ))}
          </select>
        </FormField>

        <FormField
          id="patient-ward"
          label="Ward"
          required
          error={errors.ward?.message}
        >
          <select
            id="patient-ward"
            aria-invalid={errors.ward ? "true" : "false"}
            aria-describedby={errors.ward ? "patient-ward-error" : undefined}
            {...register("ward")}
            className={cn(
              controlBaseClassName,
              errors.ward && controlErrorClassName
            )}
          >
            <option value="">Select hospital ward</option>
            {WARDS.map((ward) => (
              <option key={ward} value={ward}>
                {ward}
              </option>
            ))}
          </select>
        </FormField>

        <FormField
          id="patient-department"
          label="Department"
          required
          hint="Selecting a department filters available attending doctors"
          error={errors.department?.message}
        >
          <select
            id="patient-department"
            aria-invalid={errors.department ? "true" : "false"}
            aria-describedby={
              errors.department
                ? "patient-department-hint patient-department-error"
                : "patient-department-hint"
            }
            {...register("department")}
            className={cn(
              controlBaseClassName,
              errors.department && controlErrorClassName
            )}
          >
            <option value="">Select department</option>
            {DEPARTMENTS.map((dept) => (
              <option key={dept} value={dept}>
                {dept}
              </option>
            ))}
          </select>
        </FormField>

        <FormField
          id="patient-doctor"
          label="Attending Doctor"
          required
          hint={
            selectedDepartment
              ? `Showing physicians in ${selectedDepartment}`
              : "Choose a department first to view assigned physicians"
          }
          error={errors.doctor?.message}
        >
          <select
            id="patient-doctor"
            disabled={!selectedDepartment}
            aria-invalid={errors.doctor ? "true" : "false"}
            aria-describedby={
              errors.doctor
                ? "patient-doctor-hint patient-doctor-error"
                : "patient-doctor-hint"
            }
            {...register("doctor")}
            className={cn(
              controlBaseClassName,
              errors.doctor && controlErrorClassName
            )}
          >
            <option value="">
              {selectedDepartment
                ? "Select attending doctor"
                : "Select department first"}
            </option>
            {departmentDoctors.map((doc) => (
              <option key={doc} value={doc}>
                {doc}
              </option>
            ))}
          </select>
        </FormField>

        <FormField
          id="patient-admission-date"
          label="Admission Date"
          required
          hint={`Must be on or before today (${todayIso})`}
          error={errors.admission_date?.message}
        >
          <input
            id="patient-admission-date"
            type="date"
            max={todayIso}
            aria-invalid={errors.admission_date ? "true" : "false"}
            aria-describedby={
              errors.admission_date
                ? "patient-admission-date-hint patient-admission-date-error"
                : "patient-admission-date-hint"
            }
            {...register("admission_date")}
            className={cn(
              controlBaseClassName,
              errors.admission_date && controlErrorClassName
            )}
          />
        </FormField>
      </div>

      <div className="flex flex-col-reverse gap-3 border-t border-line pt-5 sm:flex-row sm:justify-end">
        <Button
          type="button"
          variant="outline"
          disabled={isSubmitting}
          onClick={handleCancelClick}
        >
          Cancel
        </Button>
        <Button type="submit" variant="primary" disabled={isSubmitting}>
          {isSubmitting ? (
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
          ) : (
            <Save className="h-4 w-4" aria-hidden="true" />
          )}
          {isSubmitting ? "Saving..." : buttonText}
        </Button>
      </div>
    </form>
  );
}
