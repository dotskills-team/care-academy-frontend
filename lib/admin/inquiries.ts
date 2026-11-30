"use client";

import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { adminInquiriesApi, type InquiryListParams, type InquiryStatus } from "@/lib/api/adminInquiries";

export const inquiryKeys = {
  all: ["inquiries"] as const,
  // All under "all", so every change refreshes them together
  list: (p: InquiryListParams) => ["inquiries", "list", p] as const,
  detail: (id: string) => ["inquiries", "detail", id] as const,
  stats: ["inquiries", "stats"] as const,
  dashboard: (from: string, to: string) => ["inquiries", "dashboard", from, to] as const,
  assignees: ["inquiries", "assignees"] as const,
};

// New inquiries arrive from the website at any time
const REFRESH_MS = 60_000;

export const useAdminInquiries = (params: InquiryListParams) =>
  useQuery({
    queryKey: inquiryKeys.list(params),
    queryFn: ({ signal }) => adminInquiriesApi.list(params, signal),
    placeholderData: keepPreviousData,
    refetchInterval: REFRESH_MS,
  });

// For the topbar bell. Under "all", so changing a status refreshes it.
export const useNewInquiries = (enabled: boolean) =>
  useQuery({
    queryKey: [...inquiryKeys.all, "notifications"],
    queryFn: ({ signal }) => adminInquiriesApi.list({ page: 1, limit: 5, status: "New" }, signal),
    refetchInterval: REFRESH_MS,
    enabled,
  });

export const useInquiry = (id: string) =>
  useQuery({ queryKey: inquiryKeys.detail(id), queryFn: ({ signal }) => adminInquiriesApi.get(id, signal) });

export const useInquiryStats = () =>
  useQuery({
    queryKey: inquiryKeys.stats,
    queryFn: ({ signal }) => adminInquiriesApi.stats(signal),
    refetchInterval: REFRESH_MS,
  });

export const useInquiryDashboard = (from: string, to: string, enabled: boolean) =>
  useQuery({
    queryKey: inquiryKeys.dashboard(from, to),
    queryFn: ({ signal }) => adminInquiriesApi.dashboard({ from, to }, signal),
    placeholderData: keepPreviousData,
    refetchInterval: REFRESH_MS,
    enabled,
  });

export const useInquiryAssignees = (enabled: boolean) =>
  useQuery({
    queryKey: inquiryKeys.assignees,
    queryFn: ({ signal }) => adminInquiriesApi.assignees(signal),
    enabled,
  });

function useInquiryMutation<TVars, TData>(fn: (vars: TVars) => Promise<TData>) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: fn,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: inquiryKeys.all }),
  });
}

export const useSetInquiryStatus = () =>
  useInquiryMutation(({ id, status }: { id: string; status: InquiryStatus }) =>
    adminInquiriesApi.setStatus(id, status),
  );
export const useAssignInquiry = () =>
  useInquiryMutation(({ id, assignedTo }: { id: string; assignedTo: string | null }) =>
    adminInquiriesApi.assign(id, assignedTo),
  );
export const useAddInquiryNote = () =>
  useInquiryMutation(({ id, text }: { id: string; text: string }) => adminInquiriesApi.addNote(id, text));

export function useDeleteInquiry() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => adminInquiriesApi.remove(id),
    onSuccess: (_data, id) => {
      // Dropped first, so the refresh below does not ask for a record that is gone
      queryClient.removeQueries({ queryKey: inquiryKeys.detail(id) });
      return queryClient.invalidateQueries({ queryKey: inquiryKeys.all });
    },
  });
}
