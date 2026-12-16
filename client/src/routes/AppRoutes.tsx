import { Suspense, lazy } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import { LoadingSkeleton } from "@/components/ui/LoadingSkeleton";
import { DashboardLayout } from "@/layouts/DashboardLayout";
import { DashboardPage } from "@/pages/DashboardPage";

const PatientsPage = lazy(() =>
  import("@/pages/PatientsPage").then((m) => ({ default: m.PatientsPage }))
);
const AddPatientPage = lazy(() =>
  import("@/pages/AddPatientPage").then((m) => ({ default: m.AddPatientPage }))
);
const EditPatientPage = lazy(() =>
  import("@/pages/EditPatientPage").then((m) => ({ default: m.EditPatientPage }))
);
const PatientDetailsPage = lazy(() =>
  import("@/pages/PatientDetailsPage").then((m) => ({
    default: m.PatientDetailsPage,
  }))
);
const SettingsPage = lazy(() =>
  import("@/pages/SettingsPage").then((m) => ({ default: m.SettingsPage }))
);

function RouteFallback() {
  return <LoadingSkeleton variant="table" rows={6} />;
}

export function AppRoutes() {
  return (
    <Routes>
      <Route element={<DashboardLayout />}>
        <Route path="/" element={<DashboardPage />} />
        <Route
          path="/patients"
          element={
            <Suspense fallback={<RouteFallback />}>
              <PatientsPage />
            </Suspense>
          }
        />
        <Route
          path="/patients/new"
          element={
            <Suspense fallback={<RouteFallback />}>
              <AddPatientPage />
            </Suspense>
          }
        />
        <Route
          path="/patients/:id"
          element={
            <Suspense fallback={<RouteFallback />}>
              <PatientDetailsPage />
            </Suspense>
          }
        />
        <Route
          path="/patients/:id/edit"
          element={
            <Suspense fallback={<RouteFallback />}>
              <EditPatientPage />
            </Suspense>
          }
        />
        <Route
          path="/settings"
          element={
            <Suspense fallback={<RouteFallback />}>
              <SettingsPage />
            </Suspense>
          }
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  );
}
