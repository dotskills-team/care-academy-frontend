"use client";

import { useIsFetching, useQueryClient } from "@tanstack/react-query";
import { RefreshCw } from "lucide-react";

export default function RefreshButton() {
  const queryClient = useQueryClient();
  const busy = useIsFetching() > 0;

  return (
    <button
      type="button"
      onClick={() => queryClient.invalidateQueries()}
      disabled={busy}
      className="inline-flex items-center gap-2 rounded-lg bg-brand-600 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-700 disabled:opacity-70"
    >
      <RefreshCw className={`h-4 w-4 ${busy ? "animate-spin" : ""}`} /> Refresh
    </button>
  );
}
