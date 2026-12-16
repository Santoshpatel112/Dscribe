import { useEffect, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { Plus, Users } from "lucide-react";
import { ConfirmDeleteDialog } from "@/components/patients/ConfirmDeleteDialog";
import { ConfirmDischargeDialog } from "@/components/patients/ConfirmDischargeDialog";
import { PatientCard } from "@/components/patients/PatientCard";
import { PatientDetailsDrawer } from "@/components/patients/PatientDetailsDrawer";
import {
  PatientFilters,
  type PatientFilterValues,
} from "@/components/patients/PatientFilters";
import { PatientTable } from "@/components/patients/PatientTable";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { ErrorState } from "@/components/ui/ErrorState";
import { LoadingSkeleton } from "@/components/ui/LoadingSkeleton";
import { Pagination } from "@/components/ui/Pagination";
import { SearchInput } from "@/components/ui/SearchInput";
import { usePreferences } from "@/context/PreferencesContext";
import { useToast } from "@/context/ToastContext";
import { useDebounce } from "@/hooks/useDebounce";
import {
  useDeletePatient,
  useDischargePatient,
  usePatientsList,
} from "@/hooks/usePatients";
import { extractApiErrorMessage } from "@/services/apiClient";
import type { Patient } from "@/types/patient";
import { cn } from "@/utils/cn";

export function PatientsPage() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const { defaultPageSize, tableDensity } = usePreferences();
  const { showToast } = useToast();

  const [searchInput, setSearchInput] = useState(searchParams.get("name") ?? "");
  const debouncedSearch = useDebounce(searchInput, 300);

  const [filters, setFilters] = useState<PatientFilterValues>({
    ward: searchParams.get("ward") ?? "",
    department: searchParams.get("department") ?? "",
    doctor: searchParams.get("doctor") ?? "",
    status: searchParams.get("status") ?? "",
  });

  const [page, setPage] = useState(() => {
    const raw = Number(searchParams.get("page") ?? "1");
    return Number.isInteger(raw) && raw >= 1 ? raw : 1;
  });
  const [limit, setLimit] = useState(defaultPageSize);

  useEffect(() => {
    setLimit(defaultPageSize);
  }, [defaultPageSize]);

  // Sync URL query params when searchParams change externally (e.g., TopNavbar search or Dashboard link).
  useEffect(() => {
    const urlName = searchParams.get("name") ?? "";
    const urlWard = searchParams.get("ward") ?? "";
    const urlDept = searchParams.get("department") ?? "";
    const urlDoctor = searchParams.get("doctor") ?? "";
    const urlStatus = searchParams.get("status") ?? "";

    setSearchInput(urlName);
    setFilters({
      ward: urlWard,
      department: urlDept,
      doctor: urlDoctor,
      status: urlStatus,
    });
  }, [searchParams]);

  // Reset to page 1 when search or filters change.
  const handleFiltersChange = (next: PatientFilterValues) => {
    setFilters(next);
    setPage(1);
    const params = new URLSearchParams();
    if (debouncedSearch.trim()) params.set("name", debouncedSearch.trim());
    if (next.ward) params.set("ward", next.ward);
    if (next.department) params.set("department", next.department);
    if (next.doctor) params.set("doctor", next.doctor);
    if (next.status) params.set("status", next.status);
    setSearchParams(params, { replace: true });
  };

  const handleClearAll = () => {
    setSearchInput("");
    setFilters({ ward: "", department: "", doctor: "", status: "" });
    setPage(1);
    setSearchParams({}, { replace: true });
  };

  const hasActiveFilters = Boolean(
    searchInput.trim() ||
      filters.ward ||
      filters.department ||
      filters.doctor ||
      filters.status
  );

  const { data, isLoading, isError, error, refetch, isFetching } = usePatientsList({
    name: debouncedSearch,
    ward: filters.ward,
    department: filters.department,
    doctor: filters.doctor,
    status: filters.status,
    page,
    limit,
  });

  const deleteMutation = useDeletePatient();
  const dischargeMutation = useDischargePatient();

  const [detailPatient, setDetailPatient] = useState<Patient | null>(null);
  const [dischargeTarget, setDischargeTarget] = useState<Patient | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Patient | null>(null);

  const handleConfirmDischarge = async () => {
    if (!dischargeTarget) return;
    try {
      const updated = await dischargeMutation.mutateAsync(dischargeTarget.id);
      if (detailPatient?.id === updated.id) {
        setDetailPatient(updated);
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
        title: "Unable to discharge patient",
        description: extractApiErrorMessage(err),
      });
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    const targetName = deleteTarget.name;
    try {
      await deleteMutation.mutateAsync(deleteTarget.id);
      if (detailPatient?.id === deleteTarget.id) {
        setDetailPatient(null);
      }
      showToast({
        variant: "success",
        title: "Patient record deleted",
        description: `${targetName} has been permanently removed.`,
      });
      setDeleteTarget(null);
      if (data && data.items.length === 1 && page > 1) {
        setPage((p) => p - 1);
      }
    } catch (err) {
      showToast({
        variant: "error",
        title: "Unable to delete patient",
        description: extractApiErrorMessage(err),
      });
    }
  };

  const summary = data?.summary ?? {
    total_patients: 0,
    admitted_count: 0,
    discharged_count: 0,
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="font-display text-[28px] sm:text-[32px] font-bold tracking-tight text-ink">
              Patient Management
            </h1>
            <span className="inline-flex items-center gap-1.5 rounded-pill border border-teal-border bg-teal-soft px-2.5 py-0.5 text-[11.5px] font-medium text-teal">
              <span className="h-1.5 w-1.5 rounded-full bg-teal animate-pulse" aria-hidden="true" />
              Live Sync
            </span>
          </div>
          <p className="mt-1 text-[14px] text-ink-secondary">
            Manage and monitor hospital admissions.
          </p>
        </div>
        <Link to="/patients/new">
          <Button variant="primary" size="md">
            <Plus className="h-4 w-4" aria-hidden="true" />
            Add New Patient
          </Button>
        </Link>
      </div>

      {/* Summary Strip */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <Card className="flex items-center justify-between px-5 py-4">
          <div>
            <p className="text-[12.5px] font-medium text-ink-secondary">
              Total Patients
            </p>
            <p className="mt-1 font-display text-[24px] font-bold text-ink">
              {summary.total_patients}
            </p>
          </div>
          <span className="rounded-pill bg-subtle px-2.5 py-1 text-[12px] font-medium text-ink-secondary">
            All Records
          </span>
        </Card>

        <Card className="flex items-center justify-between px-5 py-4">
          <div>
            <p className="text-[12.5px] font-medium text-ink-secondary">Admitted</p>
            <p className="mt-1 font-display text-[24px] font-bold text-[#047857] dark:text-[#6EE7B7]">
              {summary.admitted_count}
            </p>
          </div>
          <span className="rounded-pill border border-[#A7F3D0] bg-[#ECFDF5] px-2.5 py-1 text-[12px] font-medium text-[#047857] dark:border-[#065F46] dark:bg-[#064E3B]/45 dark:text-[#6EE7B7]">
            Active Care
          </span>
        </Card>

        <Card className="flex items-center justify-between px-5 py-4">
          <div>
            <p className="text-[12.5px] font-medium text-ink-secondary">Discharged</p>
            <p className="mt-1 font-display text-[24px] font-bold text-[#475569] dark:text-[#CBD5E1]">
              {summary.discharged_count}
            </p>
          </div>
          <span className="rounded-pill border border-[#CBD5E1] bg-[#F1F5F9] px-2.5 py-1 text-[12px] font-medium text-[#475569] dark:border-[#334155] dark:bg-[#1E293B] dark:text-[#CBD5E1]">
            Completed
          </span>
        </Card>
      </div>

      {/* Quick Status Tabs & Search / Multi-Filter Panel */}
      <Card className="p-4 sm:p-5 space-y-4">
        <div className="flex flex-col gap-3 border-b border-line pb-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Filter by admission status">
            {[
              { label: "All Patients", value: "", count: summary.total_patients },
              { label: "Admitted", value: "Admitted", count: summary.admitted_count },
              { label: "Discharged", value: "Discharged", count: summary.discharged_count },
            ].map((tab) => {
              const active = filters.status === tab.value;
              return (
                <button
                  key={tab.label}
                  type="button"
                  onClick={() =>
                    handleFiltersChange({ ...filters, status: tab.value })
                  }
                  aria-pressed={active}
                  className={cn(
                    "inline-flex items-center gap-2 rounded-pill px-3.5 py-1.5 text-[13px] font-medium transition-colors",
                    active
                      ? "bg-teal text-white"
                      : "bg-canvas text-ink-secondary hover:bg-subtle hover:text-ink border border-line"
                  )}
                >
                  <span>{tab.label}</span>
                  <span
                    className={cn(
                      "rounded-pill px-1.5 py-0.5 text-[11px] font-semibold",
                      active ? "bg-white/20 text-white" : "bg-surface text-ink-muted"
                    )}
                  >
                    {tab.count}
                  </span>
                </button>
              );
            })}
          </div>

          {isFetching && !isLoading && (
            <span className="text-[12px] font-medium text-teal">
              Refreshing records...
            </span>
          )}
        </div>

        <div role="search" aria-label="Search and filter patients" className="space-y-4">
          <SearchInput
            value={searchInput}
            onChange={(val) => {
              setSearchInput(val);
              setPage(1);
            }}
            onClear={() => {
              setSearchInput("");
              setPage(1);
            }}
            placeholder="Search by patient name (e.g., Rahul Sharma)..."
          />

          <PatientFilters
            filters={filters}
            onChange={handleFiltersChange}
            onClearAll={handleClearAll}
            hasActiveFilters={hasActiveFilters}
          />
        </div>
      </Card>

      {/* Results Area */}
      {isLoading ? (
        <LoadingSkeleton variant="table" rows={6} />
      ) : isError ? (
        <ErrorState
          title="Failed to fetch patient admissions"
          message={extractApiErrorMessage(error)}
          onRetry={() => refetch()}
        />
      ) : !data || data.items.length === 0 ? (
        <EmptyState
          title={
            hasActiveFilters
              ? "No patients match your filters"
              : "No patient records found"
          }
          description={
            hasActiveFilters
              ? "Try adjusting your search query or clearing one or more ward, department, doctor, or status filters."
              : "There are currently no patient admissions in the database. Add a patient to begin."
          }
          icon={<Users className="h-5 w-5" aria-hidden="true" />}
          action={
            hasActiveFilters ? (
              <Button variant="outline" onClick={handleClearAll}>
                Clear All Filters
              </Button>
            ) : (
              <Link to="/patients/new">
                <Button variant="primary">
                  <Plus className="h-4 w-4" aria-hidden="true" />
                  Add New Patient
                </Button>
              </Link>
            )
          }
        />
      ) : (
        <Card className="overflow-hidden">
          {/* Desktop & Tablet Table */}
          <div className="hidden md:block">
            <PatientTable
              patients={data.items}
              density={tableDensity}
              onView={(p) => setDetailPatient(p)}
              onEdit={(p) => navigate(`/patients/${p.id}/edit`)}
              onDischarge={(p) => setDischargeTarget(p)}
              onDelete={(p) => setDeleteTarget(p)}
            />
          </div>

          {/* Mobile Responsive Cards */}
          <div className="grid grid-cols-1 gap-3 p-4 md:hidden">
            {data.items.map((patient) => (
              <PatientCard
                key={patient.id}
                patient={patient}
                onView={(p) => setDetailPatient(p)}
                onEdit={(p) => navigate(`/patients/${p.id}/edit`)}
                onDischarge={(p) => setDischargeTarget(p)}
                onDelete={(p) => setDeleteTarget(p)}
              />
            ))}
          </div>

          <Pagination
            page={data.page}
            totalPages={data.total_pages}
            totalItems={data.total}
            limit={data.limit}
            onPageChange={(nextPage) => setPage(nextPage)}
            onLimitChange={(nextLimit) => {
              setLimit(nextLimit);
              setPage(1);
            }}
          />
        </Card>
      )}

      {/* Drawers & Confirmation Dialogs */}
      <PatientDetailsDrawer
        patient={detailPatient}
        onClose={() => setDetailPatient(null)}
        onEdit={(p) => {
          setDetailPatient(null);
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

      <ConfirmDeleteDialog
        patient={deleteTarget}
        isDeleting={deleteMutation.isPending}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}
