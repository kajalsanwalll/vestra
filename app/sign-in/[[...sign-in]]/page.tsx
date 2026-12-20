
import { SignIn } from "@clerk/nextjs";

export default function SignInPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-[#F8F6F1] px-4 py-12">
      <div className="w-full max-w-md">
        <p className="mb-8 text-center font-[family-name:var(--font-cormorant)] text-4xl tracking-[0.12em] text-[#382C27]">
          VESTRA
        </p>
        <SignIn
          fallbackRedirectUrl="/dashboard"
          signUpUrl="/sign-up"
        />
      </div>
    </main>
  );
}
