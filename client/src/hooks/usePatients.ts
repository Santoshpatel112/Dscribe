import { useEffect } from "react";
import {
  useMutation,
  useQuery,
  useQueryClient,
  type QueryClient,
} from "@tanstack/react-query";
import { API_BASE_URL } from "@/services/apiClient";
import { patientService } from "@/services/patientService";
import type { Patient, PatientFormValues, PatientQueryParams } from "@/types/patient";

export const patientQueryKeys = {
  all: ["patients"] as const,
  lists: () => [...patientQueryKeys.all, "list"] as const,
  list: (params: PatientQueryParams) => [...patientQueryKeys.lists(), params] as const,
  details: () => [...patientQueryKeys.all, "detail"] as const,
  detail: (id: string) => [...patientQueryKeys.details(), id] as const,
  dashboard: ["dashboard", "stats"] as const,
  health: ["system", "health"] as const,
};

const SYNC_CHANNEL_NAME = "dscribe_patients_sync_v1";

function broadcastPatientChange(action: string, patientId?: string) {
  if (typeof BroadcastChannel === "undefined") return;
  try {
    const channel = new BroadcastChannel(SYNC_CHANNEL_NAME);
    channel.postMessage({ action, patientId, timestamp: Date.now() });
    channel.close();
  } catch {
    // Ignore BroadcastChannel errors in restricted browsers/tests.
  }
}

function invalidateAllPatientData(queryClient: QueryClient, patientId?: string) {
  queryClient.invalidateQueries({
    queryKey: patientQueryKeys.all,
    refetchType: "all",
  });
  queryClient.invalidateQueries({
    queryKey: patientQueryKeys.dashboard,
    refetchType: "all",
  });
  if (patientId) {
    queryClient.invalidateQueries({
      queryKey: patientQueryKeys.detail(patientId),
      refetchType: "all",
    });
  }
}

export function useRealtimePatientSync() {
  const queryClient = useQueryClient();

  useEffect(() => {
    let channel: BroadcastChannel | null = null;
    if (typeof BroadcastChannel !== "undefined") {
      try {
        channel = new BroadcastChannel(SYNC_CHANNEL_NAME);
        channel.onmessage = () => {
          invalidateAllPatientData(queryClient);
        };
      } catch {
        channel = null;
      }
    }

    let eventSource: EventSource | null = null;
    if (typeof EventSource !== "undefined") {
      try {
        eventSource = new EventSource(`${API_BASE_URL}/api/events`);
        eventSource.addEventListener("sync", (event) => {
          try {
            const payload = JSON.parse((event as MessageEvent).data) as {
              type?: string;
              patient_id?: string;
            };
            if (payload.type === "patients_changed") {
              invalidateAllPatientData(queryClient, payload.patient_id);
            } else if (payload.type === "settings_changed") {
              window.dispatchEvent(new CustomEvent("dscribe:settings-sync"));
            }
          } catch {
            invalidateAllPatientData(queryClient);
          }
        });
      } catch {
        eventSource = null;
      }
    }

    return () => {
      channel?.close();
      eventSource?.close();
    };
  }, [queryClient]);
}

export function usePatientsList(params: PatientQueryParams) {
  return useQuery({
    queryKey: patientQueryKeys.list(params),
    queryFn: () => patientService.listPatients(params),
    placeholderData: (previousData) => previousData,
    staleTime: 0,
    refetchInterval: 4000,
    refetchOnWindowFocus: true,
  });
}

export function usePatientDetail(patientId: string | undefined) {
  return useQuery({
    queryKey: patientQueryKeys.detail(patientId ?? ""),
    queryFn: () => patientService.getPatient(patientId!),
    enabled: Boolean(patientId),
    staleTime: 0,
    refetchInterval: 5000,
    refetchOnWindowFocus: true,
  });
}

export function useDashboardStats() {
  return useQuery({
    queryKey: patientQueryKeys.dashboard,
    queryFn: () => patientService.getDashboardStats(),
    staleTime: 0,
    refetchInterval: 4000,
    refetchOnWindowFocus: true,
  });
}

export function useSystemHealth() {
  return useQuery({
    queryKey: patientQueryKeys.health,
    queryFn: () => patientService.getHealth(),
    retry: 1,
    refetchInterval: 10000,
  });
}

export function useCreatePatient() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: PatientFormValues) => patientService.createPatient(payload),
    onSuccess: (created: Patient) => {
      queryClient.setQueryData(patientQueryKeys.detail(created.id), created);
      invalidateAllPatientData(queryClient, created.id);
      broadcastPatientChange("create", created.id);
    },
  });
}

export function useUpdatePatient() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: PatientFormValues }) =>
      patientService.updatePatient(id, payload),
    onSuccess: (updated: Patient, variables) => {
      queryClient.setQueryData(patientQueryKeys.detail(variables.id), updated);
      invalidateAllPatientData(queryClient, variables.id);
      broadcastPatientChange("update", variables.id);
    },
  });
}

export function useDischargePatient() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (patientId: string) => patientService.dischargePatient(patientId),
    onSuccess: (updated: Patient, patientId) => {
      queryClient.setQueryData(patientQueryKeys.detail(patientId), updated);
      invalidateAllPatientData(queryClient, patientId);
      broadcastPatientChange("discharge", patientId);
    },
  });
}

export function useDeletePatient() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (patientId: string) => patientService.deletePatient(patientId),
    onSuccess: (_data, patientId) => {
      queryClient.removeQueries({ queryKey: patientQueryKeys.detail(patientId) });
      invalidateAllPatientData(queryClient);
      broadcastPatientChange("delete", patientId);
    },
  });
}
