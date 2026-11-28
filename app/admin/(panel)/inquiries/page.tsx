import InquiriesManager from "@/components/admin/inquiries/InquiriesManager";

export const metadata = { title: "Inquiries" };

export default function InquiriesPage({ searchParams }: { searchParams: { id?: string | string[] } }) {
  // Only a record id is used, since it becomes part of an API path
  const id = typeof searchParams.id === "string" && /^[a-f\d]{24}$/i.test(searchParams.id) ? searchParams.id : undefined;
  return <InquiriesManager key={id ?? "list"} initialId={id} />;
}
