import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Activity,
  ArrowRight,
  BedDouble,
  CalendarCheck,
  CheckCircle2,
  Eye,
  Plus,
  Users,
} from "lucide-react";
import { DashboardStatsCard } from "@/components/dashboard/DashboardStatsCard";
import { ConfirmDischargeDialog } from "@/components/patients/ConfirmDischargeDialog";
import { PatientDetailsDrawer } from "@/components/patients/PatientDetailsDrawer";
import { Button } from "@/components/ui/Button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { ErrorState } from "@/components/ui/ErrorState";
import { LoadingSkeleton } from "@/components/ui/LoadingSkeleton";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { useToast } from "@/context/ToastContext";
import { useDashboardStats, useDischargePatient } from "@/hooks/usePatients";
import { extractApiErrorMessage } from "@/services/apiClient";
import type { Patient } from "@/types/patient";
import { formatDisplayDate, formatShortId, getInitials } from "@/utils/formatters";

export function DashboardPage() {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const { data: stats, isLoading, isError, error, refetch } = useDashboardStats();
  const dischargeMutation = useDischargePatient();

  const [selectedPatient, setSelectedPatient] = useState<Patient | null>(null);
  const [dischargeTarget, setDischargeTarget] = useState<Patient | null>(null);

  const handleConfirmDischarge = async () => {
    if (!dischargeTarget) return;
    try {
      const updated = await dischargeMutation.mutateAsync(dischargeTarget.id);
      if (selectedPatient?.id === updated.id) {
        setSelectedPatient(updated);
      }
      showToast({
        variant: "success",
        title: "Patient discharged",
        description: `${updated.name} has been marked as Discharged.`,
      });
      setDischargeTarget(null);
    } catch (err) {
      showToast({
        variant: "error",
        title: "Discharge failed",
        description: extractApiErrorMessage(err),
      });
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="h-8 w-64 animate-pulse rounded bg-subtle" />
            <div className="mt-2 h-4 w-80 animate-pulse rounded bg-subtle" />
          </div>
        </div>
        <LoadingSkeleton variant="cards" />
        <LoadingSkeleton variant="table" rows={5} />
      </div>
    );
  }

  if (isError || !stats) {
    return (
      <ErrorState
        title="Unable to load dashboard statistics"
        message={extractApiErrorMessage(error)}
        onRetry={() => refetch()}
      />
    );
  }

  const maxWardTotal = Math.max(
    1,
    ...stats.ward_distribution.map((item) => item.total)
  );
  const maxDeptTotal = Math.max(
    1,
    ...stats.department_distribution.map((item) => item.total)
  );

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="font-display text-[28px] sm:text-[32px] font-bold tracking-tight text-ink">
              Admissions Dashboard
            </h1>
            <span className="inline-flex items-center gap-1.5 rounded-pill border border-teal-border bg-teal-soft px-2.5 py-0.5 text-[11.5px] font-medium text-teal">
              <span className="h-1.5 w-1.5 rounded-full bg-teal animate-pulse" aria-hidden="true" />
              Live Sync
            </span>
          </div>
          <p className="mt-1 text-[14px] text-ink-secondary">
            Real-time overview of inpatient capacity, ward occupancy, and recent
            admissions.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link to="/patients">
            <Button variant="outline" size="md">
              View All Patients
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Button>
          </Link>
          <Link to="/patients/new">
            <Button variant="primary" size="md">
              <Plus className="h-4 w-4" aria-hidden="true" />
              Quick Add Patient
            </Button>
          </Link>
        </div>
      </div>

      {/* KPI Cards */}
      <section aria-label="Hospital admission key metrics">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <DashboardStatsCard
            title="Total Patients"
            value={stats.total_patients}
            subtitle="All patient records in registry"
            icon={<Users className="h-5 w-5" aria-hidden="true" />}
            accent="teal"
          />
          <DashboardStatsCard
            title="Currently Admitted"
            value={stats.currently_admitted}
            subtitle="Active inpatients under care"
            icon={<BedDouble className="h-5 w-5" aria-hidden="true" />}
            accent="emerald"
          />
          <DashboardStatsCard
            title="Discharged Patients"
            value={stats.discharged_patients}
            subtitle="Completed inpatient stays"
            icon={<CheckCircle2 className="h-5 w-5" aria-hidden="true" />}
            accent="slate"
          />
          <DashboardStatsCard
            title="Today's Admissions"
            value={stats.todays_admissions}
            subtitle="New admissions recorded today"
            icon={<CalendarCheck className="h-5 w-5" aria-hidden="true" />}
            accent="amber"
          />
        </div>
      </section>

      {stats.total_patients === 0 ? (
        <EmptyState
          title="No patient admissions recorded yet"
          description="Start registering admitted patients to see real-time ward occupancy, department distribution, and recent clinical activity."
          icon={<Activity className="h-5 w-5" aria-hidden="true" />}
          action={
            <Link to="/patients/new">
              <Button variant="primary">
                <Plus className="h-4 w-4" aria-hidden="true" />
                Admit First Patient
              </Button>
            </Link>
          }
        />
      ) : (
        <>
          {/* Ward & Department Distribution */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <Card>
              <CardHeader className="border-b border-line">
                <div>
                  <CardTitle className="text-[16px]">
                    Ward-wise Patient Distribution
                  </CardTitle>
                  <p className="mt-0.5 text-[12.5px] text-ink-muted">
                    Click any ward to inspect its patients
                  </p>
                </div>
                <span className="rounded-pill bg-subtle px-2.5 py-1 text-[12px] font-medium text-ink-secondary">
                  {stats.ward_distribution.length} Wards
                </span>
              </CardHeader>
              <CardContent className="pt-4 space-y-3">
                {stats.ward_distribution.map((item) => {
                  const widthPct = Math.round((item.total / maxWardTotal) * 100);
                  return (
                    <button
                      key={item.label}
                      type="button"
                      onClick={() =>
                        navigate(`/patients?ward=${encodeURIComponent(item.label)}`)
                      }
                      className="w-full rounded-[10px] p-2 text-left transition-colors hover:bg-canvas focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal"
                    >
                      <div className="flex items-center justify-between text-[13.5px]">
                        <span className="font-medium text-ink">{item.label}</span>
                        <span className="text-[12.5px] text-ink-secondary">
                          <strong className="font-semibold text-ink">
                            {item.total}
                          </strong>{" "}
                          ({item.admitted} admitted · {item.discharged} discharged)
                        </span>
                      </div>
                      <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-subtle">
                        <div
                          className="h-full rounded-full bg-teal transition-all duration-300"
                          style={{ width: `${item.total === 0 ? 0 : Math.max(6, widthPct)}%` }}
                        />
                      </div>
                    </button>
                  );
                })}
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="border-b border-line">
                <div>
                  <CardTitle className="text-[16px]">
                    Department-wise Patient Distribution
                  </CardTitle>
                  <p className="mt-0.5 text-[12.5px] text-ink-muted">
                    Click any department to filter directory
                  </p>
                </div>
                <span className="rounded-pill bg-subtle px-2.5 py-1 text-[12px] font-medium text-ink-secondary">
                  {stats.department_distribution.length} Departments
                </span>
              </CardHeader>
              <CardContent className="pt-4 space-y-3">
                {stats.department_distribution.map((item) => {
                  const widthPct = Math.round((item.total / maxDeptTotal) * 100);
                  return (
                    <button
                      key={item.label}
                      type="button"
                      onClick={() =>
                        navigate(
                          `/patients?department=${encodeURIComponent(item.label)}`
                        )
                      }
                      className="w-full rounded-[10px] p-2 text-left transition-colors hover:bg-canvas focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal"
                    >
                      <div className="flex items-center justify-between text-[13.5px]">
                        <span className="font-medium text-ink">{item.label}</span>
                        <span className="text-[12.5px] text-ink-secondary">
                          <strong className="font-semibold text-ink">
                            {item.total}
                          </strong>{" "}
                          ({item.admitted} active)
                        </span>
                      </div>
                      <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-subtle">
                        <div
                          className="h-full rounded-full bg-[#0F766E] transition-all duration-300"
                          style={{ width: `${item.total === 0 ? 0 : Math.max(6, widthPct)}%` }}
                        />
                      </div>
                    </button>
                  );
                })}
              </CardContent>
            </Card>
          </div>

          {/* Recent Patients Table & Recent Admissions Feed */}
          <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
            <Card className="xl:col-span-2 overflow-hidden">
              <CardHeader className="border-b border-line">
                <div>
                  <CardTitle className="text-[16px]">Recent Patients</CardTitle>
                  <p className="mt-0.5 text-[12.5px] text-ink-muted">
                    Latest admitted and discharged patient records
                  </p>
                </div>
                <Link
                  to="/patients"
                  className="text-[13px] font-medium text-teal hover:underline"
                >
                  Open full directory
                </Link>
              </CardHeader>

              <div className="table-wrapper">
                <table className="w-full min-w-[600px] border-separate border-spacing-0 text-left">
                  <thead className="bg-canvas">
                    <tr>
                      <th className="border-b border-line px-4 py-2.5 text-[11.5px] font-semibold uppercase tracking-wider text-ink-muted">
                        Patient
                      </th>
                      <th className="border-b border-line px-3 py-2.5 text-[11.5px] font-semibold uppercase tracking-wider text-ink-muted">
                        Ward / Dept
                      </th>
                      <th className="border-b border-line px-3 py-2.5 text-[11.5px] font-semibold uppercase tracking-wider text-ink-muted">
                        Doctor
                      </th>
                      <th className="border-b border-line px-3 py-2.5 text-[11.5px] font-semibold uppercase tracking-wider text-ink-muted">
                        Status
                      </th>
                      <th className="border-b border-line px-4 py-2.5 text-right text-[11.5px] font-semibold uppercase tracking-wider text-ink-muted">
                        Details
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-line">
                    {stats.recent_patients.map((patient) => (
                      <tr key={patient.id} className="hover:bg-canvas/70">
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-2.5">
                            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-teal-soft text-[11.5px] font-bold text-teal border border-teal-border">
                              {getInitials(patient.name)}
                            </span>
                            <div className="min-w-0">
                              <p className="truncate text-[13.5px] font-semibold text-ink">
                                {patient.name}
                              </p>
                              <p className="text-[11.5px] text-ink-muted">
                                {formatShortId(patient.id)} · {patient.age}y {patient.gender}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="px-3 py-3 text-[13px]">
                          <p className="font-medium text-ink">{patient.ward}</p>
                          <p className="text-[11.5px] text-ink-muted">
                            {patient.department}
                          </p>
                        </td>
                        <td className="px-3 py-3 text-[13px] text-ink-secondary whitespace-nowrap">
                          {patient.doctor}
                        </td>
                        <td className="px-3 py-3 whitespace-nowrap">
                          <StatusBadge status={patient.status} />
                        </td>
                        <td className="px-4 py-3 text-right">
                          <button
                            type="button"
                            onClick={() => setSelectedPatient(patient)}
                            aria-label={`Inspect ${patient.name}`}
                            className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-ink-secondary hover:bg-subtle hover:text-ink"
                          >
                            <Eye className="h-4 w-4" aria-hidden="true" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>

            <Card>
              <CardHeader className="border-b border-line">
                <div>
                  <CardTitle className="text-[16px]">Recent Admissions</CardTitle>
                  <p className="mt-0.5 text-[12.5px] text-ink-muted">
                    Currently admitted patients
                  </p>
                </div>
              </CardHeader>
              <CardContent className="pt-4">
                {stats.recent_admissions.length === 0 ? (
                  <p className="py-6 text-center text-[13px] text-ink-muted">
                    No currently admitted patients.
                  </p>
                ) : (
                  <ul className="space-y-3">
                    {stats.recent_admissions.map((patient) => (
                      <li
                        key={patient.id}
                        className="flex items-start justify-between gap-3 rounded-[10px] border border-line bg-canvas p-3"
                      >
                        <div className="min-w-0">
                          <button
                            type="button"
                            onClick={() => setSelectedPatient(patient)}
                            className="truncate text-left text-[13.5px] font-semibold text-ink hover:text-teal"
                          >
                            {patient.name}
                          </button>
                          <p className="mt-0.5 text-[12px] text-ink-secondary">
                            {patient.ward} · {patient.department}
                          </p>
                          <p className="mt-0.5 text-[11.5px] text-ink-muted">
                            {patient.doctor} · {formatDisplayDate(patient.admission_date)}
                          </p>
                        </div>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setDischargeTarget(patient)}
                          className="shrink-0 text-[12px] h-8 px-2.5"
                        >
                          Discharge
                        </Button>
                      </li>
                    ))}
                  </ul>
                )}
              </CardContent>
            </Card>
          </div>
        </>
      )}

      <PatientDetailsDrawer
        patient={selectedPatient}
        onClose={() => setSelectedPatient(null)}
        onEdit={(p) => {
          setSelectedPatient(null);
          navigate(`/patients/${p.id}/edit`);
        }}
        onDischarge={(p) => setDischargeTarget(p)}
      />

      <ConfirmDischargeDialog
        patient={dischargeTarget}
        isDischarging={dischargeMutation.isPending}
        onCancel={() => setDischargeTarget(null)}
        onConfirm={handleConfirmDischarge}
      />
    </div>
  );
}
