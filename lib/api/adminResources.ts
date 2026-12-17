// Admin calls for articles, FAQs, downloads, intakes, testimonials, the team, scholarships
// and partners (browser, cookie auth). The public pages use the matching files in lib/api.
// These server modules have the same routes, so they share one client.
import { api, apiRequest } from "./client";
import { toMultipart } from "./toMultipart";
import type { ArticleDetail, Download, Faq, IntakeEvent } from "./resources";
import type { Testimonial } from "./testimonials";
import type { TeamMember } from "./team";
import type { LeaderMessage } from "./leaderMessages";
import type { Scholarship } from "./scholarships";
import type { Partner } from "./partners";
import type { Campaign } from "./campaigns";
import type { ApiMeta } from "./types";

export interface AdminRecord {
  _id: string;
  isPublished: boolean;
  updatedAt: string;
}

export type AdminArticle = ArticleDetail & { isPublished: boolean; order: number };
export type AdminFaq = Faq & { isPublished: boolean };
export type AdminDownload = Download & { isPublished: boolean };
export type AdminIntake = IntakeEvent & { isPublished: boolean; updatedAt: string };

/** GET /<module>/admin/stats */
export interface BaseStats {
  total: number;
  published: number;
  draft: number;
}
export type ArticleStats = BaseStats & { guides: number; posts: number };
export type DownloadStats = BaseStats & { pdf: number };
export type IntakeStats = BaseStats & { closingSoon: number; closed: number };

export type ArticlePayload = Partial<
  Pick<
    AdminArticle,
    | "kind" | "title" | "excerpt" | "content" | "category" | "icon"
    | "publishedAt" | "order" | "isFeatured" | "isPublished"
  >
> & {
  /** "" removes the image; a URL picks one from the media library. A new upload is passed as a File. */
  image?: string;
};
export type FaqPayload = Partial<Pick<AdminFaq, "question" | "answer" | "order" | "isPublished">>;
export type DownloadPayload = Partial<Pick<AdminDownload, "title" | "description" | "order" | "isPublished">> & {
  /** A document already in the media library, used instead of an upload */
  libraryUrl?: string;
};
export type IntakePayload = Partial<Pick<AdminIntake, "title" | "opensAt" | "deadline" | "isPublished">> & {
  /** Country ids */
  countries?: string[];
};

export interface ListMeta extends ApiMeta {
  page: number;
  limit: number;
  totalPage: number;
}

export interface ListParams {
  page: number;
  limit: number;
  sort: string;
  searchTerm?: string;
  /** Exact-match query params such as isPublished or kind; empty values are left out */
  filters?: Record<string, string>;
}

function toQuery(p: ListParams) {
  const q = new URLSearchParams({ page: String(p.page), limit: String(p.limit), sort: p.sort });
  if (p.searchTerm?.trim()) q.set("searchTerm", p.searchTerm.trim());
  Object.entries(p.filters ?? {}).forEach(([key, value]) => value && q.set(key, value));
  return q.toString();
}

// A plain interface, so components can infer T, S and P from the client they are given
export interface AdminApi<T extends AdminRecord, S extends BaseStats, P extends object> {
  /** Also the React Query cache key */
  path: string;
  list: (params: ListParams, signal?: AbortSignal) => Promise<{ items: T[]; meta: ListMeta }>;
  stats: (signal?: AbortSignal) => Promise<S>;
  create: (payload: P, file?: File) => Promise<T>;
  update: (id: string, payload: P, file?: File) => Promise<T>;
  remove: (id: string) => Promise<T>;
}

function createAdminApi<T extends AdminRecord, S extends BaseStats, P extends object>(
  path: string,
  fileField?: string,
): AdminApi<T, S, P> {
  return {
    path,
    list: async (params: ListParams, signal?: AbortSignal) => {
      const res = await apiRequest<T[]>(`${path}/admin?${toQuery(params)}`, { signal });
      return { items: res.data, meta: res.meta as ListMeta };
    },
    stats: (signal?: AbortSignal) => api.get<S>(`${path}/admin/stats`, signal),
    create: (payload: P, file?: File) => api.post<T>(path, toMultipart(payload, file, fileField)),
    update: (id: string, payload: P, file?: File) =>
      api.patch<T>(`${path}/${id}`, toMultipart(payload, file, fileField)),
    remove: (id: string) => api.delete<T>(`${path}/${id}`),
  };
}

export type AdminTestimonial = Testimonial & { isPublished: boolean };
export type TestimonialStats = BaseStats & { missingImage: number };
export type TestimonialPayload = Partial<
  Pick<AdminTestimonial, "name" | "course" | "quote" | "order" | "isPublished">
> & {
  /** "" removes the photo; a URL picks one from the media library. A new upload is passed as a File. */
  image?: string;
};

export const testimonialsApi = createAdminApi<AdminTestimonial, TestimonialStats, TestimonialPayload>(
  "/testimonial",
  "image",
);
export type AdminTeamMember = TeamMember & { isPublished: boolean };
export type TeamMemberStats = BaseStats & { missingImage: number };
export type TeamMemberPayload = Partial<Pick<AdminTeamMember, "name" | "role" | "order" | "isPublished">> & {
  /** "" removes the photo; a URL picks one from the media library. A new upload is passed as a File. */
  image?: string;
};

export const teamApi = createAdminApi<AdminTeamMember, TeamMemberStats, TeamMemberPayload>("/team-member", "image");

export type AdminLeaderMessage = LeaderMessage & { isPublished: boolean };
export type LeaderMessageStats = BaseStats & { missingImage: number };
export type LeaderMessagePayload = Partial<
  Pick<AdminLeaderMessage, "designation" | "name" | "message" | "order" | "isPublished">
> & {
  /** "" removes the photo; a URL picks one from the media library. A new upload is passed as a File. */
  image?: string;
};

export const leaderMessagesApi = createAdminApi<AdminLeaderMessage, LeaderMessageStats, LeaderMessagePayload>(
  "/leader-message",
  "image",
);

export const articlesApi = createAdminApi<AdminArticle, ArticleStats, ArticlePayload>("/article", "image");
export const faqsApi = createAdminApi<AdminFaq, BaseStats, FaqPayload>("/faq");
export const downloadsApi = createAdminApi<AdminDownload, DownloadStats, DownloadPayload>("/download", "file");
export const intakesApi = createAdminApi<AdminIntake, IntakeStats, IntakePayload>("/intake-event");

export type AdminScholarship = Omit<Scholarship, "country"> & {
  /** null once the country has been deleted */
  country: Scholarship["country"] | null;
  isPublished: boolean;
  isExpired: boolean;
};
export type ScholarshipStats = BaseStats & { expired: number; missingLink: number };
export type ScholarshipPayload = Partial<
  Pick<AdminScholarship, "name" | "levels" | "amount" | "provider" | "deadline" | "link" | "order" | "isPublished">
> & {
  /** Country id */
  country?: string;
};

export const scholarshipsApi = createAdminApi<AdminScholarship, ScholarshipStats, ScholarshipPayload>("/scholarship");

export type AdminPartner = Partner & { isPublished: boolean };
export type PartnerStats = BaseStats & { missingImage: number };
export type PartnerPayload = Partial<Pick<AdminPartner, "name" | "website" | "order" | "isPublished">> & {
  /** "" removes the logo; a URL picks one from the media library. A new upload is passed as a File. */
  image?: string;
};

export const partnersApi = createAdminApi<AdminPartner, PartnerStats, PartnerPayload>("/partner", "image");

export type AdminCampaign = Campaign & {
  startsOn: string;
  endsOn: string;
  isPublished: boolean;
  /** Where the dates put it today */
  schedule: "Running" | "Scheduled" | "Ended";
};
export type CampaignStats = BaseStats & { running: number; ended: number };
export type CampaignPayload = Partial<
  Pick<
    AdminCampaign,
    | "title" | "badge" | "text" | "highlights" | "buttonLabel" | "buttonLink"
    | "autoCloseSeconds" | "repeatAfterMinutes" | "startsOn" | "endsOn" | "isPublished"
  >
> & {
  /** "" removes the picture; a URL picks one from the media library. A new upload is passed as a File. */
  image?: string;
};

export const campaignsApi = createAdminApi<AdminCampaign, CampaignStats, CampaignPayload>("/campaign", "image");
