import { useEffect, useRef } from "react";
import { CheckCircle2, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/Button";
import type { Patient } from "@/types/patient";

interface ConfirmDischargeDialogProps {
  patient: Patient | null;
  isDischarging: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}

export function ConfirmDischargeDialog({
  patient,
  isDischarging,
  onCancel,
  onConfirm,
}: ConfirmDischargeDialogProps) {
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
      aria-labelledby="discharge-dialog-title"
      onCancel={(e) => {
        if (isDischarging) {
          e.preventDefault();
          return;
        }
        onCancel();
      }}
      onClick={(e) => {
        if (!isDischarging && e.target === dialogRef.current) {
          onCancel();
        }
      }}
      className="m-auto w-[calc(100vw-2rem)] max-w-[440px] rounded-card border border-line bg-surface p-6 text-ink shadow-elevated"
    >
      {patient && (
        <div>
          <div className="flex items-start gap-3.5">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-teal-soft text-teal border border-teal-border">
              <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <h1
                id="discharge-dialog-title"
                className="font-display text-[18px] font-bold text-ink"
              >
                Discharge Patient?
              </h1>
              <p className="mt-1.5 text-[13.5px] leading-relaxed text-ink-secondary">
                Confirm marking{" "}
                <strong className="font-semibold text-ink">{patient.name}</strong>{" "}
                as <strong className="font-semibold text-ink">Discharged</strong>.
                Their clinical admission record will remain archived in the system.
              </p>
            </div>
          </div>

          <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <Button
              type="button"
              variant="outline"
              autoFocus
              disabled={isDischarging}
              onClick={onCancel}
            >
              Cancel
            </Button>
            <Button
              type="button"
              variant="primary"
              disabled={isDischarging}
              onClick={onConfirm}
            >
              {isDischarging && (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              )}
              {isDischarging ? "Updating..." : "Confirm Discharge"}
            </Button>
          </div>
        </div>
      )}
    </dialog>
  );
}
