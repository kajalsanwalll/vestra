
import { Suspense } from "react";
import { SignIn } from "@clerk/nextjs";

export default function SignInPage() {
  return (
    <div className="min-h-screen flex items-center justify-center">
      <div>
        <p className="text-2xl font-bold text-center mb-6">
          VESTRA
        </p>

        <Suspense fallback={<div className="min-h-[400px]" />}>
          <SignIn
            fallbackRedirectUrl="/dashboard"
            signUpUrl="/sign-up"
          />
        </Suspense>
      </div>
    </div>
  );
}
