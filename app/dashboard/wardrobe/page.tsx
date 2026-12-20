import { auth } from "@clerk/nextjs/server";
import DashboardShell from "@/components/dashboard/dashboard-shell";

export default async function WardrobePage() {
  await auth.protect();

  return <DashboardShell view="wardrobe" />;
}