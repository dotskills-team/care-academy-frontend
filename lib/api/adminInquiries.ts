// Admin calls for inquiries (browser, cookie auth). The public form posts to /inquiry
// from components/InquiryForm.tsx.
import { api, apiRequest } from "./client";
import type { ApiMeta } from "./types";
import type { InquiryStatus } from "@/lib/admin/types";

export type { InquiryStatus };

// Same list as the server's INQUIRY_STATUSES
export const INQUIRY_STATUSES: InquiryStatus[] = ["New", "Contacted", "Closed"];

export interface InquiryPerson {
  _id: string;
  name: string;
}

export interface AdminInquiry {
  _id: string;
  name: string;
  phone: string;
  email: string;
  countries: string[];
  level: string;
  subject: string;
  education: string;
  english: string;
  intake: string;
  message: string;
  /** Path of the page the form was on */
  source: string;
  consentAt: string;
  status: InquiryStatus;
  assignedTo: InquiryPerson | null;
  createdAt: string;
  updatedAt: string;
}

export interface InquiryNote {
  _id: string;
  text: string;
  author: InquiryPerson | null;
  createdAt: string;
}

/** GET /inquiry/:id */
export interface InquiryDetail extends AdminInquiry {
  notes: InquiryNote[];
}

/** GET /inquiry/stats (all time) */
export interface InquiryStats {
  total: number;
  new: number;
  contacted: number;
  closed: number;
  /** Not closed and without a counsellor */
  unassigned: number;
  /** Not closed and assigned to the signed-in user */
  mine: number;
}

export interface InquiryCounts {
  total: number;
  new: number;
  contacted: number;
  closed: number;
}

/** GET /inquiry/dashboard */
export interface InquiryDashboard {
  from: string;
  to: string;
  groupBy: "day" | "month";
  totals: InquiryCounts;
  /** The period of the same length just before */
  previous: InquiryCounts;
  trend: { date: string; value: number }[];
  recent: AdminInquiry[];
}

export interface InquiryListMeta extends ApiMeta {
  page: number;
  limit: number;
  totalPage: number;
}

export interface InquiryFilters {
  searchTerm?: string;
  status?: string;
  /** "me", "none" or a user id */
  assignedTo?: string;
  /** "YYYY-MM-DD", both included */
  from?: string;
  to?: string;
}

export type InquiryListParams = InquiryFilters & { page: number; limit: number };

function toQuery(params: object) {
  const q = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    const text = String(value ?? "").trim();
    if (text) q.set(key, text);
  });
  return q.toString();
}

export const adminInquiriesApi = {
  list: async (params: InquiryListParams, signal?: AbortSignal) => {
    const res = await apiRequest<AdminInquiry[]>(`/inquiry?${toQuery(params)}`, { signal });
    return { inquiries: res.data, meta: res.meta as InquiryListMeta };
  },
  get: (id: string, signal?: AbortSignal) => api.get<InquiryDetail>(`/inquiry/${id}`, signal),
  stats: (signal?: AbortSignal) => api.get<InquiryStats>("/inquiry/stats", signal),
  dashboard: (range: { from: string; to: string }, signal?: AbortSignal) =>
    api.get<InquiryDashboard>(`/inquiry/dashboard?${toQuery(range)}`, signal),
  assignees: (signal?: AbortSignal) => api.get<InquiryPerson[]>("/inquiry/assignees", signal),
  export: (filters: InquiryFilters) =>
    api.get<{ filename: string; count: number; csv: string }>(`/inquiry/export?${toQuery(filters)}`),
  setStatus: (id: string, status: InquiryStatus) => api.patch<InquiryDetail>(`/inquiry/${id}`, { status }),
  assign: (id: string, assignedTo: string | null) =>
    api.patch<InquiryDetail>(`/inquiry/${id}/assign`, { assignedTo }),
  addNote: (id: string, text: string) => api.post<InquiryDetail>(`/inquiry/${id}/notes`, { text }),
  remove: (id: string) => api.delete<null>(`/inquiry/${id}`),
};
