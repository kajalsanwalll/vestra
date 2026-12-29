
import { auth, currentUser } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import DashboardShell from "@/components/dashboard/dashboard-shell";
import prisma from "@/lib/prisma";

export default async function DashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ tryOn?: string }>;
}) {
  await auth.protect();

  const { userId } = await auth();
  const clerkUser = await currentUser();

  if (!userId) {
    redirect("/sign-in");
  }

  const user = await prisma.user.upsert({
    where: { clerkId: userId },
    update: {},
    create: {
      clerkId: userId,
      email:
        clerkUser?.primaryEmailAddress?.emailAddress ?? null,
      firstName: clerkUser?.firstName ?? null,
      lastName: clerkUser?.lastName ?? null,
      imageUrl: clerkUser?.imageUrl ?? null,
    },
  });

  if (user.heightCm === null || user.weightKg === null) {
    redirect("/dashboard/setup");
  }

  const params = await searchParams;
  const isTryOn = params.tryOn === "true";

  return (
    <DashboardShell
      view={isTryOn ? "try-on" : "overview"}
    />
  );
}
