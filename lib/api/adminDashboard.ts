// Admin call for the dashboard's content figures and lists (browser, cookie auth). The
// inquiry figures come from lib/api/adminInquiries.ts.
import { api } from "./client";
import type { IntakeStatus } from "./resources";

export type StatResource = "university" | "country" | "program" | "article";

/** GET /dashboard/overview. Each part holds only what the user's role may read. */
export interface DashboardOverview {
  stats: {
    resource: StatResource;
    published: number;
    /** Published now and created in the last 7 days */
    addedThisWeek: number;
  }[];
  contentUpdates: {
    id: string;
    /** Permission resource, e.g. "teamMember" */
    resource: string;
    /** Readable name of the kind of content */
    type: string;
    name: string;
    action: "added" | "updated";
    at: string;
  }[];
  /** Published intakes whose deadline has not passed, soonest first */
  deadlines: {
    id: string;
    title: string;
    countries: string[];
    /** "YYYY-MM-DD" */
    deadline: string;
    status: IntakeStatus;
  }[];
  /** Sign-ins, inquiries, notes and uploads. Not an audit log. */
  activity: {
    id: string;
    kind: "login" | "inquiry" | "note" | "upload";
    text: string;
    at: string;
  }[];
}

export const adminDashboardApi = {
  overview: (signal?: AbortSignal) => api.get<DashboardOverview>("/dashboard/overview", signal),
};
