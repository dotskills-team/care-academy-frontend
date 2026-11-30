"use client";

import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { mediaApi, type MediaListParams } from "@/lib/api/adminMedia";
import { useCurrentUser } from "@/lib/auth/hooks";

const KEY = "media";

/** Whether to offer "Choose from library". The API enforces the same permission. */
export function useCanBrowseMedia() {
  const { data: me } = useCurrentUser();
  if (!me) return false;
  return (me.role.isSystem && me.role.name === "SUPER_ADMIN") || me.role.permissions.includes("media:read");
}

// Content forms also add files and change where they are used, so these always refetch
// when the page is opened.
export const useMediaStats = () =>
  useQuery({
    queryKey: [KEY, "stats"],
    queryFn: ({ signal }) => mediaApi.stats(signal),
    refetchOnMount: "always",
  });

export const useMediaList = (params: MediaListParams) =>
  useQuery({
    queryKey: [KEY, "list", params],
    queryFn: ({ signal }) => mediaApi.list(params, signal),
    placeholderData: keepPreviousData,
    refetchOnMount: "always",
  });

export const useMediaDetail = (id: string) =>
  useQuery({
    queryKey: [KEY, "detail", id],
    queryFn: ({ signal }) => mediaApi.detail(id, signal),
    // Where a file is used decides whether it can be deleted, so never show it stale
    staleTime: 0,
    gcTime: 0,
  });

export function useMediaMutations() {
  const queryClient = useQueryClient();
  // Not the detail of a deleted file: refetching it would only return a 404
  const refresh = () =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: [KEY, "list"] }),
      queryClient.invalidateQueries({ queryKey: [KEY, "stats"] }),
    ]);

  return {
    upload: useMutation({ mutationFn: (files: File[]) => mediaApi.upload(files), onSuccess: refresh }),
    updateAlt: useMutation({
      mutationFn: ({ id, alt }: { id: string; alt: string }) => mediaApi.updateAlt(id, alt),
      onSuccess: (_data, { id }) =>
        Promise.all([refresh(), queryClient.invalidateQueries({ queryKey: [KEY, "detail", id] })]),
    }),
    remove: useMutation({ mutationFn: (id: string) => mediaApi.remove(id), onSuccess: refresh }),
  };
}
