import { createHash, timingSafeEqual } from "crypto";
import { revalidateTag } from "next/cache";
import { NextResponse } from "next/server";
import { COUNTRIES_TAG } from "@/lib/api/countries";
import { UNIVERSITIES_TAG } from "@/lib/api/universities";
import { PROGRAMS_TAG } from "@/lib/api/programs";
import { SERVICES_TAG } from "@/lib/api/services";
import { TESTIMONIALS_TAG } from "@/lib/api/testimonials";
import { TEAM_TAG } from "@/lib/api/team";
import { SCHOLARSHIPS_TAG } from "@/lib/api/scholarships";
import { PARTNERS_TAG } from "@/lib/api/partners";
import { CAMPAIGNS_TAG } from "@/lib/api/campaigns";
import { RESOURCES_TAG } from "@/lib/api/resources";

// Called by the API after content changes, so the public pages update at once.
const ALLOWED_TAGS: string[] = [COUNTRIES_TAG, UNIVERSITIES_TAG, PROGRAMS_TAG, SERVICES_TAG, RESOURCES_TAG, TESTIMONIALS_TAG, TEAM_TAG, SCHOLARSHIPS_TAG, PARTNERS_TAG, CAMPAIGNS_TAG];

// Compare digests so the check takes the same time whatever the input looks like
const digest = (value: string) => createHash("sha256").update(value).digest();

export async function POST(request: Request) {
  const secret = process.env.REVALIDATE_SECRET;
  const given = request.headers.get("x-revalidate-secret") ?? "";
  if (!secret || !timingSafeEqual(digest(given), digest(secret))) {
    return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });
  }

  const body = (await request.json().catch(() => null)) as { tags?: unknown } | null;
  const tags = Array.isArray(body?.tags)
    ? body.tags.filter((tag): tag is string => typeof tag === "string" && ALLOWED_TAGS.includes(tag))
    : [];
  if (!tags.length) {
    return NextResponse.json({ success: false, message: "No valid tags" }, { status: 400 });
  }

  tags.forEach((tag) => revalidateTag(tag));
  return NextResponse.json({ success: true, revalidated: tags });
}
