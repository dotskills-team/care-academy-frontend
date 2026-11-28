"use client";

import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  adminServicesApi,
  type NewServicePayload,
  type ServiceListParams,
  type ServicePayload,
} from "@/lib/api/adminServices";

export const serviceKeys = {
  all: ["services"] as const,
  list: (p: ServiceListParams) => ["services", "list", p] as const,
  // Under "all", so every create, update and delete refreshes it too
  stats: ["services", "stats"] as const,
};

export const useServiceStats = () =>
  useQuery({ queryKey: serviceKeys.stats, queryFn: ({ signal }) => adminServicesApi.stats(signal) });

export const useAdminServices = (params: ServiceListParams) =>
  useQuery({
    queryKey: serviceKeys.list(params),
    queryFn: ({ signal }) => adminServicesApi.list(params, signal),
    placeholderData: keepPreviousData,
  });

function useServiceMutation<TVars, TData>(fn: (vars: TVars) => Promise<TData>) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: fn,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: serviceKeys.all }),
  });
}

export const useCreateService = () =>
  useServiceMutation((payload: NewServicePayload) => adminServicesApi.create(payload));
export const useUpdateService = () =>
  useServiceMutation(({ id, payload }: { id: string; payload: ServicePayload }) =>
    adminServicesApi.update(id, payload),
  );
export const useDeleteService = () => useServiceMutation((id: string) => adminServicesApi.remove(id));
