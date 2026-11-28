import type { AdminInquiry } from "@/lib/api/adminInquiries";

// Dates are shown and filtered as Bangladesh time, like on the server
const TIME_ZONE = "Asia/Dhaka";

export const formatDate = (value: string) =>
  new Date(value).toLocaleDateString("en-GB", {
    timeZone: TIME_ZONE, day: "numeric", month: "short", year: "numeric",
  });

export const formatDateTime = (value: string) =>
  new Date(value).toLocaleString("en-GB", {
    timeZone: TIME_ZONE, day: "numeric", month: "short", year: "numeric", hour: "numeric", minute: "2-digit", hour12: true,
  });

export const destinationOf = (i: AdminInquiry) => i.countries.join(", ") || "—";

export const interestOf = (i: AdminInquiry) => [i.level, i.subject].filter(Boolean).join(" · ") || "—";

export const initialsOf = (name: string) =>
  name.split(/\s+/).filter(Boolean).slice(0, 2).map((part) => part[0].toUpperCase()).join("");

/** wa.me needs the country code; local Bangladeshi numbers ("01…") get 880. */
export function whatsappUrl(phone: string): string {
  const digits = phone.replace(/\D/g, "");
  const international = /^01\d{9}$/.test(digits) ? `88${digits}` : digits.replace(/^00/, "");
  return `https://wa.me/${international}`;
}
