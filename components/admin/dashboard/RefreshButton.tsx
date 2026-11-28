"use client";

import { useIsFetching, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { RefreshCw } from "lucide-react";

// Reloads both kinds of data: the API queries and the server component's (getDashboardOverview).
export default function RefreshButton() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const fetching = useIsFetching() > 0;
  const [pending, startTransition] = useTransition();
  const busy = pending || fetching;

  return (
    <button
      type="button"
      onClick={() => {
        queryClient.invalidateQueries();
        startTransition(() => router.refresh());
      }}
      disabled={busy}
      className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-70"
    >
      <RefreshCw className={`h-4 w-4 ${busy ? "animate-spin" : ""}`} /> Refresh
    </button>
  );
}
