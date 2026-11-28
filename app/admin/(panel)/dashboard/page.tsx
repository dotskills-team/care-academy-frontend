import DashboardView from "@/components/admin/dashboard/DashboardView";
import { getDashboardOverview } from "@/lib/admin/dashboard";

export const metadata = { title: "Dashboard" };

export default async function DashboardPage() {
  const overview = await getDashboardOverview();
  return <DashboardView overview={overview} />;
}
