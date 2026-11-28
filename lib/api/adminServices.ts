// Admin calls for services (browser, cookie auth). The public pages
// use lib/api/services.ts instead.
import { api, apiRequest } from "./client";
import type { Service, ServiceProvider } from "./services";
import type { ApiMeta } from "./types";

export type { ServiceProvider };

export interface AdminService extends Service {
  isPublished: boolean;
  createdAt?: string;
}

/** GET /service/admin/stats */
export interface ServiceStats {
  total: number;
  published: number;
  draft: number;
  care: number;
  partner: number;
  /** Featured and published: what the home page shows */
  featured: number;
}

export interface ServiceListMeta extends ApiMeta {
  page: number;
  limit: number;
  totalPage: number;
}

export interface ServiceListParams {
  page: number;
  limit: number;
  searchTerm?: string;
  deliveredBy?: string;
  /** "true" | "false" | undefined (all) */
  isPublished?: string;
}

export type ServicePayload = Partial<
  Pick<
    AdminService,
    "title" | "description" | "deliveredBy" | "icon" | "homeIcon" | "order" | "isFeatured" | "isPublished"
  >
>;

export type NewServicePayload = ServicePayload &
  Pick<AdminService, "title" | "description" | "deliveredBy">;

function toQuery(p: ServiceListParams) {
  const q = new URLSearchParams({ page: String(p.page), limit: String(p.limit), sort: "order title" });
  if (p.searchTerm?.trim()) q.set("searchTerm", p.searchTerm.trim());
  if (p.deliveredBy) q.set("deliveredBy", p.deliveredBy);
  if (p.isPublished) q.set("isPublished", p.isPublished);
  return q.toString();
}

export const adminServicesApi = {
  list: async (params: ServiceListParams, signal?: AbortSignal) => {
    const res = await apiRequest<AdminService[]>(`/service/admin?${toQuery(params)}`, { signal });
    return { services: res.data, meta: res.meta as ServiceListMeta };
  },
  stats: (signal?: AbortSignal) => api.get<ServiceStats>("/service/admin/stats", signal),
  create: (payload: NewServicePayload) => api.post<AdminService>("/service", payload),
  update: (id: string, payload: ServicePayload) => api.patch<AdminService>(`/service/${id}`, payload),
  remove: (id: string) => api.delete<AdminService>(`/service/${id}`),
};
