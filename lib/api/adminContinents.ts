// Admin calls for continents (browser, cookie auth). They use the country permissions.
import { api } from "./client";
import type { Continent } from "./continents";

export interface AdminContinent extends Continent {
  /** Live countries (drafts included) in this continent */
  countryCount: number;
  updatedAt?: string;
}

export type ContinentPayload = Partial<Pick<Continent, "name" | "emoji" | "order">>;

export const adminContinentsApi = {
  list: (signal?: AbortSignal) => api.get<AdminContinent[]>("/continent/admin", signal),
  create: (payload: ContinentPayload) => api.post<Continent>("/continent", payload),
  update: (id: string, payload: ContinentPayload) => api.patch<Continent>(`/continent/${id}`, payload),
  remove: (id: string) => api.delete<Continent>(`/continent/${id}`),
};
