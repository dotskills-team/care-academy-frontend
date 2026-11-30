"use client";

import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { AdminApi, AdminRecord, BaseStats, ListParams } from "@/lib/api/adminResources";

// Query hooks shared by the four resource modules. Everything is cached under the
// module's path, so every create, update and delete refreshes its list and stats.

export const useResourceStats = <T extends AdminRecord, S extends BaseStats, P extends object>(
  client: AdminApi<T, S, P>,
) => useQuery({ queryKey: [client.path, "stats"], queryFn: ({ signal }) => client.stats(signal) });

export const useResourceList = <T extends AdminRecord, S extends BaseStats, P extends object>(
  client: AdminApi<T, S, P>,
  params: ListParams,
) =>
  useQuery({
    queryKey: [client.path, "list", params],
    queryFn: ({ signal }) => client.list(params, signal),
    placeholderData: keepPreviousData,
  });

export function useResourceMutations<T extends AdminRecord, S extends BaseStats, P extends object>(
  client: AdminApi<T, S, P>,
) {
  const queryClient = useQueryClient();
  const onSuccess = () => queryClient.invalidateQueries({ queryKey: [client.path] });

  return {
    create: useMutation({
      mutationFn: ({ payload, file }: { payload: P; file?: File }) => client.create(payload, file),
      onSuccess,
    }),
    update: useMutation({
      mutationFn: ({ id, payload, file }: { id: string; payload: P; file?: File }) =>
        client.update(id, payload, file),
      onSuccess,
    }),
    remove: useMutation({ mutationFn: (id: string) => client.remove(id), onSuccess }),
  };
}
