import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  Building,
  Calendar,
  CheckCircle2,
  Hash,
  Pencil,
  Stethoscope,
  Trash2,
  User,
} from "lucide-react";
import { ConfirmDeleteDialog } from "@/components/patients/ConfirmDeleteDialog";
import { ConfirmDischargeDialog } from "@/components/patients/ConfirmDischargeDialog";
import { Button } from "@/components/ui/Button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { ErrorState } from "@/components/ui/ErrorState";
import { LoadingSkeleton } from "@/components/ui/LoadingSkeleton";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { useToast } from "@/context/ToastContext";
import {
  useDeletePatient,
  useDischargePatient,
  usePatientDetail,
} from "@/hooks/usePatients";
import { extractApiErrorMessage } from "@/services/apiClient";
import { formatDisplayDate, formatShortId, getInitials } from "@/utils/formatters";

export function PatientDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { showToast } = useToast();

  const { data: patient, isLoading, isError, error, refetch } = usePatientDetail(id);
  const dischargeMutation = useDischargePatient();
  const deleteMutation = useDeletePatient();

  const [confirmDischarge, setConfirmDischarge] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const handleConfirmDischarge = async () => {
    if (!patient) return;
    try {
      const updated = await dischargeMutation.mutateAsync(patient.id);
      showToast({
        variant: "success",
        title: "Patient discharged",
        description: `${updated.name} has been marked as Discharged.`,
      });
      setConfirmDischarge(false);
    } catch (err) {
      showToast({
        variant: "error",
        title: "Discharge failed",
        description: extractApiErrorMessage(err),
      });
    }
  };

  const handleConfirmDelete = async () => {
    if (!patient) return;
    const name = patient.name;
    try {
      await deleteMutation.mutateAsync(patient.id);
      showToast({
        variant: "success",
        title: "Patient deleted",
        description: `${name} has been removed from records.`,
      });
      navigate("/patients");
    } catch (err) {
      showToast({
        variant: "error",
        title: "Delete failed",
        description: extractApiErrorMessage(err),
      });
    }
  };

  return (
    <div className="mx-auto max-w-[860px] space-y-6">
      <div>
        <Link
          to="/patients"
          className="inline-flex items-center gap-1.5 text-[13px] font-medium text-ink-secondary hover:text-teal"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to Patient Management
        </Link>
      </div>

      {isLoading ? (
        <LoadingSkeleton variant="detail" />
      ) : isError || !patient ? (
        <ErrorState
          title="Patient record not found"
          message={extractApiErrorMessage(error)}
          onRetry={() => refetch()}
        />
      ) : (
        <Card>
          <CardHeader className="flex-col items-start gap-4 border-b border-line sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-3.5">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-teal-soft text-[16px] font-bold text-teal border border-teal-border">
                {getInitials(patient.name)}
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2.5">
                  <CardTitle className="text-[22px] font-bold">
                    {patient.name}
                  </CardTitle>
                  <StatusBadge status={patient.status} />
                </div>
                <p className="mt-0.5 text-[12.5px] text-ink-muted">
                  {formatShortId(patient.id)} · Admitted{" "}
                  {formatDisplayDate(patient.admission_date)}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => navigate(`/patients/${patient.id}/edit`)}
              >
                <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                Edit
              </Button>
              {patient.status === "Admitted" && (
                <Button
                  variant="primary"
                  size="sm"
                  onClick={() => setConfirmDischarge(true)}
                >
                  <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                  Mark as Discharged
                </Button>
              )}
              <Button
                variant="outline"
                size="sm"
                onClick={() => setConfirmDelete(true)}
                className="text-[#DC2626] border-[#FECACA] hover:bg-[#FEF2F2]"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                Delete
              </Button>
            </div>
          </CardHeader>

          <CardContent className="pt-6">
            <dl className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="rounded-[10px] border border-line bg-canvas p-4">
                <dt className="flex items-center gap-1.5 text-[12px] text-ink-muted">
                  <Hash className="h-3.5 w-3.5" aria-hidden="true" />
                  Patient MongoDB ID
                </dt>
                <dd className="mt-1 break-all font-mono text-[13px] font-medium text-ink">
                  {patient.id}
                </dd>
              </div>

              <div className="rounded-[10px] border border-line bg-canvas p-4">
                <dt className="flex items-center gap-1.5 text-[12px] text-ink-muted">
                  <User className="h-3.5 w-3.5" aria-hidden="true" />
                  Age &amp; Gender
                </dt>
                <dd className="mt-1 text-[14.5px] font-semibold text-ink">
                  {patient.age} years · {patient.gender}
                </dd>
              </div>

              <div className="rounded-[10px] border border-line bg-canvas p-4">
                <dt className="flex items-center gap-1.5 text-[12px] text-ink-muted">
                  <Building className="h-3.5 w-3.5 text-teal" aria-hidden="true" />
                  Assigned Ward
                </dt>
                <dd className="mt-1 text-[14.5px] font-semibold text-ink">
                  {patient.ward}
                </dd>
              </div>

              <div className="rounded-[10px] border border-line bg-canvas p-4">
                <dt className="flex items-center gap-1.5 text-[12px] text-ink-muted">
                  <Building className="h-3.5 w-3.5" aria-hidden="true" />
                  Department
                </dt>
                <dd className="mt-1 text-[14.5px] font-semibold text-ink">
                  {patient.department}
                </dd>
              </div>

              <div className="rounded-[10px] border border-line bg-canvas p-4">
                <dt className="flex items-center gap-1.5 text-[12px] text-ink-muted">
                  <Stethoscope className="h-3.5 w-3.5 text-teal" aria-hidden="true" />
                  Attending Doctor
                </dt>
                <dd className="mt-1 text-[14.5px] font-semibold text-ink">
                  {patient.doctor}
                </dd>
              </div>

              <div className="rounded-[10px] border border-line bg-canvas p-4">
                <dt className="flex items-center gap-1.5 text-[12px] text-ink-muted">
                  <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                  Admission Date
                </dt>
                <dd className="mt-1 text-[14.5px] font-semibold text-ink">
                  {formatDisplayDate(patient.admission_date)}
                </dd>
              </div>
            </dl>
          </CardContent>
        </Card>
      )}

      <ConfirmDischargeDialog
        patient={confirmDischarge ? (patient ?? null) : null}
        isDischarging={dischargeMutation.isPending}
        onCancel={() => setConfirmDischarge(false)}
        onConfirm={handleConfirmDischarge}
      />

      <ConfirmDeleteDialog
        patient={confirmDelete ? (patient ?? null) : null}
        isDeleting={deleteMutation.isPending}
        onCancel={() => setConfirmDelete(false)}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}
