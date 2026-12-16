import { useEffect, useRef } from "react";
import {
  Building,
  Calendar,
  CheckCircle2,
  Clock,
  Hash,
  Pencil,
  Stethoscope,
  User,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { StatusBadge } from "@/components/ui/StatusBadge";
import type { Patient } from "@/types/patient";
import { formatDisplayDate, formatShortId, getInitials } from "@/utils/formatters";

interface PatientDetailsDrawerProps {
  patient: Patient | null;
  onClose: () => void;
  onEdit: (patient: Patient) => void;
  onDischarge: (patient: Patient) => void;
}

export function PatientDetailsDrawer({
  patient,
  onClose,
  onEdit,
  onDischarge,
}: PatientDetailsDrawerProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (patient && !dialog.open) {
      dialog.showModal();
    } else if (!patient && dialog.open) {
      dialog.close();
      dialog.returnValue = "";
    }
  }, [patient]);

  const isAdmitted = patient?.status === "Admitted";

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="drawer-patient-name"
      onCancel={() => onClose()}
      onClick={(e) => {
        if (e.target === dialogRef.current) {
          onClose();
        }
      }}
      className="my-0 mr-0 ml-auto h-dvh max-h-none w-full max-w-[460px] border-l border-line bg-surface p-0 text-ink shadow-elevated"
    >
      {patient && (
        <div className="flex h-full flex-col">
          {/* Header */}
          <div className="flex items-start justify-between gap-3 border-b border-line px-6 py-5">
            <div className="flex min-w-0 items-center gap-3.5">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-teal-soft text-[15px] font-bold text-teal border border-teal-border">
                {getInitials(patient.name)}
              </div>
              <div className="min-w-0">
                <h1
                  id="drawer-patient-name"
                  className="truncate font-display text-[20px] font-bold text-ink"
                >
                  {patient.name}
                </h1>
                <div className="mt-1 flex flex-wrap items-center gap-2">
                  <span className="text-[12.5px] font-medium text-ink-muted">
                    {formatShortId(patient.id)}
                  </span>
                  <StatusBadge status={patient.status} />
                </div>
              </div>
            </div>
            <button
              type="button"
              autoFocus
              onClick={onClose}
              aria-label="Close patient details"
              className="rounded-lg p-1.5 text-ink-muted hover:bg-subtle hover:text-ink"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>

          {/* Details Content */}
          <div className="flex-1 space-y-5 overflow-y-auto px-6 py-5">
            <div className="rounded-[12px] border border-line bg-canvas p-4">
              <p className="text-[11.5px] font-semibold uppercase tracking-wider text-ink-muted">
                Demographics &amp; Identity
              </p>
              <dl className="mt-3 grid grid-cols-2 gap-4 text-[13.5px]">
                <div>
                  <dt className="flex items-center gap-1.5 text-[12px] text-ink-muted">
                    <Hash className="h-3.5 w-3.5" aria-hidden="true" />
                    Patient ID
                  </dt>
                  <dd className="mt-0.5 break-all font-mono text-[12px] font-medium text-ink">
                    {patient.id}
                  </dd>
                </div>
                <div>
                  <dt className="flex items-center gap-1.5 text-[12px] text-ink-muted">
                    <User className="h-3.5 w-3.5" aria-hidden="true" />
                    Age / Gender
                  </dt>
                  <dd className="mt-0.5 font-medium text-ink">
                    {patient.age} years · {patient.gender}
                  </dd>
                </div>
              </dl>
            </div>

            <div className="rounded-[12px] border border-line bg-canvas p-4">
              <p className="text-[11.5px] font-semibold uppercase tracking-wider text-ink-muted">
                Clinical Assignment
              </p>
              <dl className="mt-3 space-y-3.5 text-[13.5px]">
                <div className="flex items-start justify-between gap-3">
                  <dt className="flex items-center gap-1.5 text-ink-secondary">
                    <Building className="h-4 w-4 text-teal shrink-0" aria-hidden="true" />
                    Ward
                  </dt>
                  <dd className="font-semibold text-ink">{patient.ward}</dd>
                </div>
                <div className="flex items-start justify-between gap-3">
                  <dt className="flex items-center gap-1.5 text-ink-secondary">
                    <Building className="h-4 w-4 text-ink-muted shrink-0" aria-hidden="true" />
                    Department
                  </dt>
                  <dd className="font-semibold text-ink">{patient.department}</dd>
                </div>
                <div className="flex items-start justify-between gap-3">
                  <dt className="flex items-center gap-1.5 text-ink-secondary">
                    <Stethoscope className="h-4 w-4 text-teal shrink-0" aria-hidden="true" />
                    Attending Doctor
                  </dt>
                  <dd className="font-semibold text-ink">{patient.doctor}</dd>
                </div>
                <div className="flex items-start justify-between gap-3">
                  <dt className="flex items-center gap-1.5 text-ink-secondary">
                    <Calendar className="h-4 w-4 text-ink-muted shrink-0" aria-hidden="true" />
                    Admission Date
                  </dt>
                  <dd className="font-semibold text-ink">
                    {formatDisplayDate(patient.admission_date)}
                  </dd>
                </div>
              </dl>
            </div>

            <div className="rounded-[12px] border border-line bg-surface p-4 text-[12.5px] text-ink-muted space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5">
                  <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                  Record Created
                </span>
                <span>{formatDisplayDate(patient.created_at)}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5">
                  <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                  Last Updated
                </span>
                <span>{formatDisplayDate(patient.updated_at)}</span>
              </div>
            </div>
          </div>

          {/* Footer Actions */}
          <div className="flex flex-wrap items-center justify-end gap-2.5 border-t border-line bg-canvas px-6 py-4">
            <Button variant="outline" onClick={() => onEdit(patient)}>
              <Pencil className="h-4 w-4" aria-hidden="true" />
              Edit Patient
            </Button>
            {isAdmitted && (
              <Button variant="primary" onClick={() => onDischarge(patient)}>
                <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                Mark as Discharged
              </Button>
            )}
          </div>
        </div>
      )}
    </dialog>
  );
}
