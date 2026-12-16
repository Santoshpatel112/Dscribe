import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft, UserPlus } from "lucide-react";
import { PatientForm } from "@/components/patients/PatientForm";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { useToast } from "@/context/ToastContext";
import { useCreatePatient } from "@/hooks/usePatients";
import { extractApiErrorMessage } from "@/services/apiClient";
import type { PatientFormValues } from "@/types/patient";

export function AddPatientPage() {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const createMutation = useCreatePatient();

  const handleSubmit = async (values: PatientFormValues) => {
    try {
      const created = await createMutation.mutateAsync({
        ...values,
        status: "Admitted",
      });
      showToast({
        variant: "success",
        title: "Patient admitted successfully",
        description: `${created.name} has been assigned to ${created.ward}.`,
      });
      navigate("/patients");
    } catch (err) {
      showToast({
        variant: "error",
        title: "Failed to admit patient",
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
          New Patient Admission
        </h1>
        <p className="mt-1 text-[14px] text-ink-secondary">
          Register an incoming patient, assign a ward and department, and link an
          attending physician.
        </p>
      </div>

      <Card>
        <CardHeader className="border-b border-line">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-[10px] bg-teal-soft text-teal border border-teal-border">
              <UserPlus className="h-4 w-4" aria-hidden="true" />
            </div>
            <div>
              <CardTitle className="text-[16px]">Patient Registration Form</CardTitle>
              <p className="text-[12.5px] text-ink-muted">
                All fields marked with * are required
              </p>
            </div>
          </div>
        </CardHeader>
        <CardContent className="pt-6">
          <PatientForm
            mode="create"
            onSubmit={handleSubmit}
            onCancel={() => navigate("/patients")}
          />
        </CardContent>
      </Card>
    </div>
  );
}
