"use client";

import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  adminProgramsApi,
  type NewProgramPayload,
  type ProgramListParams,
  type ProgramPayload,
} from "@/lib/api/adminPrograms";

export const programKeys = {
  all: ["programs"] as const,
  list: (p: ProgramListParams) => ["programs", "list", p] as const,
  // Under "all", so every create, update and delete refreshes it too
  stats: ["programs", "stats"] as const,
};

export const useProgramStats = () =>
  useQuery({ queryKey: programKeys.stats, queryFn: ({ signal }) => adminProgramsApi.stats(signal) });

export const useAdminPrograms = (params: ProgramListParams) =>
  useQuery({
    queryKey: programKeys.list(params),
    queryFn: ({ signal }) => adminProgramsApi.list(params, signal),
    placeholderData: keepPreviousData,
  });

function useProgramMutation<TVars, TData>(fn: (vars: TVars) => Promise<TData>) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: fn,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: programKeys.all }),
  });
}

export const useCreateProgram = () =>
  useProgramMutation((payload: NewProgramPayload) => adminProgramsApi.create(payload));
export const useUpdateProgram = () =>
  useProgramMutation(({ id, payload }: { id: string; payload: ProgramPayload }) =>
    adminProgramsApi.update(id, payload),
  );
export const useDeleteProgram = () => useProgramMutation((id: string) => adminProgramsApi.remove(id));
export const useImportPrograms = () =>
  useProgramMutation(({ csv, dryRun }: { csv: string; dryRun: boolean }) =>
    adminProgramsApi.importCsv(csv, dryRun),
  );
