// Admin calls for study programs (browser, cookie auth). The public page
// uses lib/api/programs.ts instead.
import { api, apiRequest } from "./client";
import type { Program, ProgramKind } from "./programs";
import type { ApiMeta } from "./types";

export interface AdminProgram extends Program {
  isPublished: boolean;
  createdAt?: string;
}

/** GET /program/admin/stats */
export interface ProgramStats {
  total: number;
  published: number;
  draft: number;
  levels: number;
  subjectCategories: number;
  /** A level without a note or subjects, or a category without an icon */
  missingDetails: number;
}

export interface ProgramListMeta extends ApiMeta {
  page: number;
  limit: number;
  totalPage: number;
}

export interface ProgramListParams {
  page: number;
  limit: number;
  searchTerm?: string;
  kind?: string;
  /** "true" | "false" | undefined (all) */
  isPublished?: string;
}

export type ProgramPayload = Partial<
  Pick<AdminProgram, "name" | "description" | "subjects" | "icon" | "order" | "isPublished">
>;

/** The kind is chosen when the record is created and cannot change afterwards. */
export type NewProgramPayload = ProgramPayload & { kind: ProgramKind; name: string };

export interface ProgramImportRow {
  /** Line in the CSV file */
  line: number;
  kind: ProgramKind | null;
  name: string;
  action: "create" | "update" | "error";
  errors: string[];
}

/** POST /program/import */
export interface ProgramImportResult {
  /** false after a preview, and when any row has an error */
  imported: boolean;
  summary: Record<ProgramImportRow["action"], number>;
  rows: ProgramImportRow[];
}

function toQuery(p: ProgramListParams) {
  const q = new URLSearchParams({ page: String(p.page), limit: String(p.limit), sort: "kind order name" });
  if (p.searchTerm?.trim()) q.set("searchTerm", p.searchTerm.trim());
  if (p.kind) q.set("kind", p.kind);
  if (p.isPublished) q.set("isPublished", p.isPublished);
  return q.toString();
}

export const adminProgramsApi = {
  list: async (params: ProgramListParams, signal?: AbortSignal) => {
    const res = await apiRequest<AdminProgram[]>(`/program/admin?${toQuery(params)}`, { signal });
    return { programs: res.data, meta: res.meta as ProgramListMeta };
  },
  stats: (signal?: AbortSignal) => api.get<ProgramStats>("/program/admin/stats", signal),
  create: (payload: NewProgramPayload) => api.post<AdminProgram>("/program", payload),
  update: (id: string, payload: ProgramPayload) => api.patch<AdminProgram>(`/program/${id}`, payload),
  remove: (id: string) => api.delete<AdminProgram>(`/program/${id}`),
  /** With dryRun the file is only checked */
  importCsv: (csv: string, dryRun: boolean) =>
    api.post<ProgramImportResult>("/program/import", { csv, dryRun }),
};
