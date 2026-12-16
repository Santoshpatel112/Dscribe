import { Calendar, CheckCircle2, Eye, Pencil, Stethoscope, Trash2 } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { Button } from "@/components/ui/Button";
import type { Patient } from "@/types/patient";
import { formatDisplayDate, formatShortId, getInitials } from "@/utils/formatters";

interface PatientCardProps {
  patient: Patient;
  onView: (patient: Patient) => void;
  onEdit: (patient: Patient) => void;
  onDischarge: (patient: Patient) => void;
  onDelete: (patient: Patient) => void;
}

export function PatientCard({
  patient,
  onView,
  onEdit,
  onDischarge,
  onDelete,
}: PatientCardProps) {
  const isAdmitted = patient.status === "Admitted";

  return (
    <Card className="p-4">
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-teal-soft text-[12.5px] font-bold text-teal border border-teal-border">
            {getInitials(patient.name)}
          </div>
          <div className="min-w-0">
            <h3 className="truncate font-display text-[15px] font-semibold text-ink">
              {patient.name}
            </h3>
            <p className="text-[12px] text-ink-muted">
              {formatShortId(patient.id)} · {patient.age} yrs · {patient.gender}
            </p>
          </div>
        </div>
        <StatusBadge status={patient.status} />
      </div>

      <div className="mt-3.5 grid grid-cols-2 gap-2 rounded-[10px] bg-canvas p-3 text-[12.5px]">
        <div>
          <span className="block text-[11px] text-ink-muted">Ward</span>
          <span className="font-medium text-ink">{patient.ward}</span>
        </div>
        <div>
          <span className="block text-[11px] text-ink-muted">Department</span>
          <span className="font-medium text-ink">{patient.department}</span>
        </div>
        <div className="flex items-center gap-1.5 text-ink-secondary col-span-2">
          <Stethoscope className="h-3.5 w-3.5 text-teal shrink-0" aria-hidden="true" />
          <span className="truncate">{patient.doctor}</span>
        </div>
        <div className="flex items-center gap-1.5 text-ink-secondary col-span-2">
          <Calendar className="h-3.5 w-3.5 text-ink-muted shrink-0" aria-hidden="true" />
          <span>Admitted {formatDisplayDate(patient.admission_date)}</span>
        </div>
      </div>

      <div className="mt-3.5 flex flex-wrap items-center gap-2">
        <Button
          variant="outline"
          size="sm"
          onClick={() => onView(patient)}
          className="flex-1"
        >
          <Eye className="h-3.5 w-3.5" aria-hidden="true" />
          View
        </Button>
        <Button
          variant="outline"
          size="sm"
          onClick={() => onEdit(patient)}
          className="flex-1"
        >
          <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
          Edit
        </Button>
        {isAdmitted && (
          <Button
            variant="secondary"
            size="sm"
            onClick={() => onDischarge(patient)}
            className="flex-1 text-teal-hover border-teal-border bg-teal-soft hover:bg-[#CCFBF1]"
          >
            <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
            Discharge
          </Button>
        )}
        <Button
          variant="outline"
          size="sm"
          onClick={() => onDelete(patient)}
          aria-label={`Delete ${patient.name}`}
          className="text-[#DC2626] border-[#FECACA] hover:bg-[#FEF2F2]"
        >
          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
        </Button>
      </div>
    </Card>
  );
}
