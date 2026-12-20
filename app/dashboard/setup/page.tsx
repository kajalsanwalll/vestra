
import { auth } from "@clerk/nextjs/server";
import ProfileSetupForm from "@/components/profile/profile-setup-form";

export default async function ProfileSetupPage() {
  await auth.protect();

  return <ProfileSetupForm />;
}
