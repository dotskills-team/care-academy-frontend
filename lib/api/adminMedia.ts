// Admin calls for the media library (browser, cookie auth).
import { api, apiRequest } from "./client";
import type { ApiMeta } from "./types";

export interface MediaItem {
  _id: string;
  type: "image" | "document";
  originalName: string;
  mimeType: string;
  /** Bytes of the stored file */
  size: number;
  /** Relative to the API origin: show it with assetUrl() */
  url: string;
  thumbnailUrl?: string;
  width?: number;
  height?: number;
  alt?: string;
  /** null when that user no longer exists */
  uploadedBy: { _id: string; name: string; email: string } | null;
  createdAt: string;
}

/** GET /media/:id also says where the file is used */
export type MediaDetail = MediaItem & { usage: { type: string; name: string }[] };

export interface MediaStats {
  total: number;
  images: number;
  documents: number;
  unused: number;
  totalSize: number;
}

export interface MediaListMeta extends ApiMeta {
  page: number;
  limit: number;
  totalPage: number;
}

export interface MediaListParams {
  page: number;
  limit: number;
  type: string;
  searchTerm: string;
}

// Same limits as the API (media.constants.ts)
export const MAX_MEDIA_BYTES = 10 * 1024 * 1024;
export const MAX_FILES_PER_UPLOAD = 10;
export const MEDIA_ACCEPT = ".jpg,.jpeg,.png,.webp,.gif,.pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx";

export const mediaApi = {
  list: async ({ page, limit, type, searchTerm }: MediaListParams, signal?: AbortSignal) => {
    const q = new URLSearchParams({ page: String(page), limit: String(limit), sort: "-createdAt" });
    if (type) q.set("type", type);
    if (searchTerm.trim()) q.set("searchTerm", searchTerm.trim());
    const res = await apiRequest<MediaItem[]>(`/media?${q}`, { signal });
    return { items: res.data, meta: res.meta as MediaListMeta };
  },
  stats: (signal?: AbortSignal) => api.get<MediaStats>("/media/stats", signal),
  detail: (id: string, signal?: AbortSignal) => api.get<MediaDetail>(`/media/${id}`, signal),
  // The API saves all of the files or none of them
  upload: (files: File[]) => {
    const form = new FormData();
    files.forEach((file) => form.append("files", file));
    return api.post<MediaItem[]>("/media", form);
  },
  updateAlt: (id: string, alt: string) => api.patch<MediaItem>(`/media/${id}`, { alt }),
  remove: (id: string) => api.delete<MediaItem>(`/media/${id}`),
};
