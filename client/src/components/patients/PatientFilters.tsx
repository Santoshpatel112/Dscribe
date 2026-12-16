import { RotateCcw } from "lucide-react";
import {
  ADMISSION_STATUSES,
  ALL_DOCTORS,
  DEPARTMENTS,
  DOCTORS_BY_DEPARTMENT,
  WARDS,
} from "@/config/hospitalOptions";
import { Button } from "@/components/ui/Button";
import type { Department } from "@/types/patient";

export interface PatientFilterValues {
  ward: string;
  department: string;
  doctor: string;
  status: string;
}

interface PatientFiltersProps {
  filters: PatientFilterValues;
  onChange: (next: PatientFilterValues) => void;
  onClearAll: () => void;
  hasActiveFilters: boolean;
}

const selectClass =
  "h-10 w-full rounded-[10px] border border-line-strong bg-surface px-3 text-[13.5px] text-ink transition-colors focus:border-teal focus:outline-none focus:ring-2 focus:ring-teal/20";

export function PatientFilters({
  filters,
  onChange,
  onClearAll,
  hasActiveFilters,
}: PatientFiltersProps) {
  const availableDoctors =
    filters.department && filters.department in DOCTORS_BY_DEPARTMENT
      ? DOCTORS_BY_DEPARTMENT[filters.department as Department]
      : ALL_DOCTORS;

  const handleDepartmentChange = (department: string) => {
    const validDoctors =
      department && department in DOCTORS_BY_DEPARTMENT
        ? DOCTORS_BY_DEPARTMENT[department as Department]
        : ALL_DOCTORS;
    const nextDoctor =
      filters.doctor && !validDoctors.includes(filters.doctor) ? "" : filters.doctor;

    onChange({
      ...filters,
      department,
      doctor: nextDoctor,
    });
  };

  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5 lg:items-end">
      <div>
        <label
          htmlFor="filter-ward"
          className="mb-1 block text-[12px] font-medium text-ink-secondary"
        >
          Ward
        </label>
        <select
          id="filter-ward"
          value={filters.ward}
          onChange={(e) => onChange({ ...filters, ward: e.target.value })}
          className={selectClass}
        >
          <option value="">All Wards</option>
          {WARDS.map((ward) => (
            <option key={ward} value={ward}>
              {ward}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label
          htmlFor="filter-department"
          className="mb-1 block text-[12px] font-medium text-ink-secondary"
        >
          Department
        </label>
        <select
          id="filter-department"
          value={filters.department}
          onChange={(e) => handleDepartmentChange(e.target.value)}
          className={selectClass}
        >
          <option value="">All Departments</option>
          {DEPARTMENTS.map((dept) => (
            <option key={dept} value={dept}>
              {dept}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label
          htmlFor="filter-doctor"
          className="mb-1 block text-[12px] font-medium text-ink-secondary"
        >
          Doctor
        </label>
        <select
          id="filter-doctor"
          value={filters.doctor}
          onChange={(e) => onChange({ ...filters, doctor: e.target.value })}
          className={selectClass}
        >
          <option value="">All Doctors</option>
          {availableDoctors.map((doc) => (
            <option key={doc} value={doc}>
              {doc}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label
          htmlFor="filter-status"
          className="mb-1 block text-[12px] font-medium text-ink-secondary"
        >
          Status
        </label>
        <select
          id="filter-status"
          value={filters.status}
          onChange={(e) => onChange({ ...filters, status: e.target.value })}
          className={selectClass}
        >
          <option value="">All Statuses</option>
          {ADMISSION_STATUSES.map((status) => (
            <option key={status} value={status}>
              {status}
            </option>
          ))}
        </select>
      </div>

      <div className="flex items-end">
        <Button
          type="button"
          variant="outline"
          size="md"
          onClick={onClearAll}
          disabled={!hasActiveFilters}
          className="w-full"
        >
          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          Clear Filters
        </Button>
      </div>
    </div>
  );
}
