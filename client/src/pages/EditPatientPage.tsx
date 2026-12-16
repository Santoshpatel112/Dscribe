import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Pencil } from "lucide-react";
import { PatientForm } from "@/components/patients/PatientForm";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { ErrorState } from "@/components/ui/ErrorState";
import { LoadingSkeleton } from "@/components/ui/LoadingSkeleton";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { useToast } from "@/context/ToastContext";
import { usePatientDetail, useUpdatePatient } from "@/hooks/usePatients";
import { extractApiErrorMessage } from "@/services/apiClient";
import type { PatientFormValues } from "@/types/patient";

export function EditPatientPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { showToast } = useToast();

  const { data: patient, isLoading, isError, error, refetch } = usePatientDetail(id);
  const updateMutation = useUpdatePatient();

  const handleSubmit = async (values: PatientFormValues) => {
    if (!id || !patient) return;
    try {
      const updated = await updateMutation.mutateAsync({
        id,
        payload: {
          ...values,
          status: patient.status,
        },
      });
      showToast({
        variant: "success",
        title: "Patient record updated",
        description: `Changes for ${updated.name} have been saved.`,
      });
      navigate("/patients");
    } catch (err) {
      showToast({
        variant: "error",
        title: "Failed to update patient",
        description: extractApiErrorMessage(err),
      });
      throw err;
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
        <h1 className="mt-2 font-display text-[28px] sm:text-[32px] font-bold tracking-tight text-ink">
          Edit Patient Record
        </h1>
        <p className="mt-1 text-[14px] text-ink-secondary">
          Update demographics, ward placement, or attending physician assignment.
        </p>
      </div>

      {isLoading ? (
        <LoadingSkeleton variant="detail" />
      ) : isError || !patient ? (
        <ErrorState
          title="Unable to load patient record"
          message={extractApiErrorMessage(error)}
          onRetry={() => refetch()}
        />
      ) : (
        <Card>
          <CardHeader className="border-b border-line">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-[10px] bg-teal-soft text-teal border border-teal-border">
                <Pencil className="h-4 w-4" aria-hidden="true" />
              </div>
              <div>
                <CardTitle className="text-[16px]">{patient.name}</CardTitle>
                <p className="text-[12.5px] text-ink-muted">
                  Patient ID: {patient.id}
                </p>
              </div>
            </div>
            <StatusBadge status={patient.status} />
          </CardHeader>
          <CardContent className="pt-6">
            <PatientForm
              mode="edit"
              initialValues={{
                name: patient.name,
                age: patient.age,
                gender: patient.gender,
                ward: patient.ward,
                department: patient.department,
                doctor: patient.doctor,
                admission_date: patient.admission_date,
                status: patient.status,
              }}
              onSubmit={handleSubmit}
              onCancel={() => navigate("/patients")}
            />
          </CardContent>
        </Card>
      )}
    </div>
  );
}
