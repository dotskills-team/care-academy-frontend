"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { adminContinentsApi, type ContinentPayload } from "@/lib/api/adminContinents";
import { countryKeys } from "./countries";

// Under the country keys: a country change refreshes the continent counts, and a continent
// change refreshes the country list and stats (which show continent names and gaps).
export const continentKeys = {
  list: [...countryKeys.all, "continents"] as const,
};

export const useAdminContinents = () =>
  useQuery({ queryKey: continentKeys.list, queryFn: ({ signal }) => adminContinentsApi.list(signal) });

function useContinentMutation<TVars, TData>(fn: (vars: TVars) => Promise<TData>) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: fn,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: countryKeys.all }),
  });
}

export const useCreateContinent = () => useContinentMutation((payload: ContinentPayload) => adminContinentsApi.create(payload));
export const useUpdateContinent = () =>
  useContinentMutation(({ id, payload }: { id: string; payload: ContinentPayload }) => adminContinentsApi.update(id, payload));
export const useDeleteContinent = () => useContinentMutation((id: string) => adminContinentsApi.remove(id));
