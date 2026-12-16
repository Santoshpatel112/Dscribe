import { CheckCircle2, Eye, Pencil, Trash2 } from "lucide-react";
import { StatusBadge } from "@/components/ui/StatusBadge";
import type { TableDensity } from "@/context/PreferencesContext";
import type { Patient } from "@/types/patient";
import { cn } from "@/utils/cn";
import { formatDisplayDate, formatShortId, getInitials } from "@/utils/formatters";

interface PatientTableProps {
  patients: Patient[];
  density?: TableDensity;
  onView: (patient: Patient) => void;
  onEdit: (patient: Patient) => void;
  onDischarge: (patient: Patient) => void;
  onDelete: (patient: Patient) => void;
}

export function PatientTable({
  patients,
  density = "comfortable",
  onView,
  onEdit,
  onDischarge,
  onDelete,
}: PatientTableProps) {
  const cellPy = density === "compact" ? "py-2.5" : "py-3.5";

  return (
    <div
      tabIndex={0}
      role="region"
      aria-labelledby="patient-table-caption"
      className="table-wrapper"
    >
      <table className="w-full min-w-[920px] border-separate border-spacing-0 text-left">
        <caption id="patient-table-caption" className="visually-hidden">
          Patient admissions directory
        </caption>
        <thead className="sticky top-0 z-10 bg-canvas">
          <tr>
            <th
              scope="col"
              className="border-b border-line px-4 py-3 text-[11.5px] font-semibold uppercase tracking-wider text-ink-muted"
            >
              Patient Name
            </th>
            <th
              scope="col"
              className="border-b border-line px-3 py-3 text-[11.5px] font-semibold uppercase tracking-wider text-ink-muted"
            >
              Age
            </th>
            <th
              scope="col"
              className="border-b border-line px-3 py-3 text-[11.5px] font-semibold uppercase tracking-wider text-ink-muted"
            >
              Gender
            </th>
            <th
              scope="col"
              className="border-b border-line px-3 py-3 text-[11.5px] font-semibold uppercase tracking-wider text-ink-muted"
            >
              Ward
            </th>
            <th
              scope="col"
              className="border-b border-line px-3 py-3 text-[11.5px] font-semibold uppercase tracking-wider text-ink-muted"
            >
              Department
            </th>
            <th
              scope="col"
              className="border-b border-line px-3 py-3 text-[11.5px] font-semibold uppercase tracking-wider text-ink-muted"
            >
              Doctor
            </th>
            <th
              scope="col"
              className="border-b border-line px-3 py-3 text-[11.5px] font-semibold uppercase tracking-wider text-ink-muted"
            >
              Admission Date
            </th>
            <th
              scope="col"
              className="border-b border-line px-3 py-3 text-[11.5px] font-semibold uppercase tracking-wider text-ink-muted"
            >
              Status
            </th>
            <th
              scope="col"
              className="border-b border-line px-4 py-3 text-right text-[11.5px] font-semibold uppercase tracking-wider text-ink-muted"
            >
              Actions
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-line bg-surface">
          {patients.map((patient) => {
            const isAdmitted = patient.status === "Admitted";
            return (
              <tr
                key={patient.id}
                className="group transition-colors hover:bg-canvas/70"
              >
                <th
                  scope="row"
                  className={cn(
                    "sticky left-0 bg-surface px-4 font-normal group-hover:bg-canvas border-b border-line/70",
                    cellPy
                  )}
                >
                  <button
                    type="button"
                    onClick={() => onView(patient)}
                    className="flex items-center gap-3 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal rounded-lg"
                  >
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-teal-soft text-[12px] font-bold text-teal border border-teal-border">
                      {getInitials(patient.name)}
                    </span>
                    <span className="min-w-0">
                      <span className="block truncate text-[14px] font-semibold text-ink group-hover:text-teal transition-colors">
                        {patient.name}
                      </span>
                      <span className="block text-[11.5px] text-ink-muted">
                        {formatShortId(patient.id)}
                      </span>
                    </span>
                  </button>
                </th>
                <td className={cn("px-3 text-[14px] text-ink border-b border-line/70 whitespace-nowrap", cellPy)}>
                  {patient.age} yrs
                </td>
                <td className={cn("px-3 text-[13.5px] text-ink-secondary border-b border-line/70 whitespace-nowrap", cellPy)}>
                  {patient.gender}
                </td>
                <td className={cn("px-3 text-[13.5px] text-ink border-b border-line/70 whitespace-nowrap", cellPy)}>
                  <span className="inline-flex items-center rounded-md bg-subtle px-2 py-0.5 text-[12.5px] font-medium text-ink">
                    {patient.ward}
                  </span>
                </td>
                <td className={cn("px-3 text-[13.5px] text-ink-secondary border-b border-line/70 whitespace-nowrap", cellPy)}>
                  {patient.department}
                </td>
                <td className={cn("px-3 text-[13.5px] text-ink border-b border-line/70 whitespace-nowrap", cellPy)}>
                  {patient.doctor}
                </td>
                <td className={cn("px-3 text-[13.5px] text-ink-secondary border-b border-line/70 whitespace-nowrap", cellPy)}>
                  {formatDisplayDate(patient.admission_date)}
                </td>
                <td className={cn("px-3 border-b border-line/70 whitespace-nowrap", cellPy)}>
                  <StatusBadge status={patient.status} />
                </td>
                <td className={cn("px-4 text-right border-b border-line/70 whitespace-nowrap", cellPy)}>
                  <div className="inline-flex items-center justify-end gap-1">
                    <button
                      type="button"
                      onClick={() => onView(patient)}
                      aria-label={`View details for ${patient.name}`}
                      title="View details"
                      className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-ink-secondary hover:bg-subtle hover:text-ink"
                    >
                      <Eye className="h-4 w-4" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onEdit(patient)}
                      aria-label={`Edit ${patient.name}`}
                      title="Edit patient"
                      className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-ink-secondary hover:bg-subtle hover:text-ink"
                    >
                      <Pencil className="h-4 w-4" aria-hidden="true" />
                    </button>
                    {isAdmitted && (
                      <button
                        type="button"
                        onClick={() => onDischarge(patient)}
                        aria-label={`Mark ${patient.name} as Discharged`}
                        title="Mark as Discharged"
                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-teal hover:bg-teal-soft hover:text-teal-hover"
                      >
                        <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => onDelete(patient)}
                      aria-label={`Delete ${patient.name}`}
                      title="Delete patient"
                      className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-ink-muted hover:bg-[#FEF2F2] hover:text-[#DC2626] dark:hover:bg-[#450A0A]/60 dark:hover:text-[#FCA5A5]"
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
