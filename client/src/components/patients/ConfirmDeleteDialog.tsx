import { useEffect, useRef } from "react";
import { AlertTriangle, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/Button";
import type { Patient } from "@/types/patient";

interface ConfirmDeleteDialogProps {
  patient: Patient | null;
  isDeleting: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}

export function ConfirmDeleteDialog({
  patient,
  isDeleting,
  onCancel,
  onConfirm,
}: ConfirmDeleteDialogProps) {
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

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="delete-dialog-title"
      onCancel={(e) => {
        if (isDeleting) {
          e.preventDefault();
          return;
        }
        onCancel();
      }}
      onClick={(e) => {
        if (!isDeleting && e.target === dialogRef.current) {
          onCancel();
        }
      }}
      className="m-auto w-[calc(100vw-2rem)] max-w-[440px] rounded-card border border-line bg-surface p-6 text-ink shadow-elevated"
    >
      {patient && (
        <div>
          <div className="flex items-start gap-3.5">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#FEF2F2] text-[#DC2626]">
              <AlertTriangle className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <h1
                id="delete-dialog-title"
                className="font-display text-[18px] font-bold text-ink"
              >
                Delete Patient Record?
              </h1>
              <p className="mt-1.5 text-[13.5px] leading-relaxed text-ink-secondary">
                You are about to permanently delete{" "}
                <strong className="font-semibold text-ink">{patient.name}</strong>{" "}
                ({patient.ward} · {patient.department}). This action cannot be undone.
              </p>
              <p className="mt-2 text-[12.5px] text-ink-muted">
                Tip: If the patient has completed treatment, consider marking them
                as Discharged instead.
              </p>
            </div>
          </div>

          <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <Button
              type="button"
              variant="outline"
              autoFocus
              disabled={isDeleting}
              onClick={onCancel}
            >
              Cancel
            </Button>
            <Button
              type="button"
              variant="danger"
              disabled={isDeleting}
              onClick={onConfirm}
            >
              {isDeleting && (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              )}
              {isDeleting ? "Deleting..." : "Delete Patient"}
            </Button>
          </div>
        </div>
      )}
    </dialog>
  );
}
